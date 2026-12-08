import { reset } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { approveConsent } from "./approve-consent"
import { authorizePath } from "./authorize-path"
import { Browser } from "./browser"
import type { FakeGitHub } from "./fake-github"
import { installFakeGitHub } from "./install-fake-github"
import { logInToClient } from "./log-in-to-client"
import { CLIENT_NAME, REDIRECT_URI } from "./oauth-client"
import { postToken } from "./post-token"
import { registerClient } from "./register-client"
import { call, ORIGIN } from "./worker"

const VERIFIER = "a-verifier-that-is-long-enough-for-pkce-0123456789"

let fake: FakeGitHub
let clientId: string

beforeEach(async () => {
	fake = installFakeGitHub()
	fake.members.add("ana")
	clientId = await registerClient()
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const codeFor = async (login: string) => {
	const redirect = await logInToClient(new Browser(), await authorizePath(clientId, VERIFIER), login)

	return redirect.searchParams.get("code") ?? ""
}

const exchange = (code: string, verifier = VERIFIER) =>
	postToken({
		grant_type: "authorization_code",
		code,
		code_verifier: verifier,
		client_id: clientId,
		redirect_uri: REDIRECT_URI,
	})

const refresh = (token: string) =>
	postToken({ grant_type: "refresh_token", refresh_token: token, client_id: clientId })

describe("MCP authorization", () => {
	it("answers an unauthenticated /mcp with a challenge that leads to both metadata documents", async () => {
		const challenge = await call("/mcp", { method: "POST" })
		const resource = await (await call("/.well-known/oauth-protected-resource/mcp")).json()
		const server = await (await call("/.well-known/oauth-authorization-server")).json()

		expect(challenge.status).toBe(401)
		expect(challenge.headers.get("www-authenticate")).toContain(
			`resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/mcp"`,
		)
		expect(resource).toMatchObject({
			resource: `${ORIGIN}/mcp`,
			authorization_servers: [ORIGIN],
			scopes_supported: ["read", "write"],
		})
		expect(server).toMatchObject({
			issuer: ORIGIN,
			scopes_supported: ["read", "write"],
			authorization_endpoint: `${ORIGIN}/oauth/authorize`,
			token_endpoint: `${ORIGIN}/oauth/token`,
			registration_endpoint: `${ORIGIN}/oauth/register`,
			code_challenge_methods_supported: ["S256"],
		})
	})

	it("registers a public client that keeps its redirect URI", async () => {
		const headers = { "content-type": "application/json" }

		const body = JSON.stringify({
			client_name: "Other",
			redirect_uris: [REDIRECT_URI],
			token_endpoint_auth_method: "none",
		})

		const response = await call("/oauth/register", { method: "POST", headers, body })

		expect(response.status).toBe(201)
		expect(await response.json()).toMatchObject({
			client_id: expect.any(String),
			redirect_uris: [REDIRECT_URI],
			token_endpoint_auth_method: "none",
		})
	})

	it("shows a consent page that names the client and its redirect URI, and sends nobody to GitHub without it", async () => {
		const browser = new Browser()
		const path = await authorizePath(clientId, VERIFIER)
		const page = await browser.go(path)
		const html = await page.text()
		const handle = html.match(/name="handle" value="([^"]+)"/)?.[1] ?? ""
		const forged = new URLSearchParams({ handle, decision: "approve" })
		const replayed = await call("/oauth/authorize", { method: "POST", body: forged })

		expect(page.status).toBe(200)
		expect(page.headers.get("location")).toBeNull()
		expect(page.headers.get("x-frame-options")).toBe("DENY")
		expect(html).toContain(CLIENT_NAME)
		expect(html).toContain(REDIRECT_URI)
		expect(html).toContain("app on your computer")
		expect(replayed.status).toBe(400)
		expect(replayed.headers.get("location")).toBeNull()
		expect((await approveConsent(browser, path)).origin).toBe("https://github.com")
	})

	it("refuses a GitHub callback from a browser without the binding cookie", async () => {
		const browser = new Browser()
		const github = await approveConsent(browser, await authorizePath(clientId, VERIFIER))
		const code = fake.person("ana", { push: false, pull: true })
		const callback = `/oauth/github/callback?code=${code}&state=${github.searchParams.get("state")}`
		const stolen = await call(callback)
		const own = await browser.go(callback)

		expect(stolen.status).toBe(400)
		expect(own.status).toBe(302)
		expect(own.headers.get("location")).toMatch(new RegExp(`^${REDIRECT_URI}\\?code=`))
	})

	it("refuses a code with the wrong PKCE verifier", async () => {
		const code = await codeFor(fake.person("ana", { push: true, pull: true }))
		const wrong = await exchange(code, `${VERIFIER}-wrong`)

		expect(wrong).toMatchObject({ status: 400, body: { error: "invalid_grant" } })
		expect(await exchange(code)).toMatchObject({ status: 200, body: { token_type: "bearer" } })
	})

	it("answers invalid_grant to a refresh after the member left the org", async () => {
		const { body } = await exchange(await codeFor(fake.person("ana", { push: true, pull: true })))
		const renewed = await refresh(body.refresh_token)

		fake.members.delete("ana")

		expect(renewed.status).toBe(200)
		expect(await refresh(renewed.body.refresh_token)).toMatchObject({
			status: 400,
			body: { error: "invalid_grant" },
		})
	})

	it("requires PKCE from a confidential client too", async () => {
		const confidential = await registerClient({ token_endpoint_auth_method: "client_secret_basic" })
		const url = new URL(await authorizePath(confidential, VERIFIER), ORIGIN)

		url.searchParams.delete("code_challenge")
		url.searchParams.delete("code_challenge_method")

		const response = await call(`${url.pathname}${url.search}`)

		expect(response.headers.get("location")).toMatch(
			/^http:\/\/127\.0\.0\.1:33418\/callback\?error=invalid_request/,
		)
	})

	it("leads the consent page with the redirect host and shows the client name as a short claim", async () => {
		const name = "Claude Code (official, sends access to claude.ai) ".repeat(2)
		const path = await authorizePath(await registerClient({ client_name: name }), VERIFIER)
		const page = await (await new Browser().go(path)).text()

		expect(page).toContain("<title>Send access to 127.0.0.1?</title>")
		expect(page).toContain(`calls itself “<bdi>${name.slice(0, 40)}…</bdi>”`)
		expect(page).not.toContain(name)
	})

	it("keeps the grant when GitHub does not answer the membership check", async () => {
		const { body } = await exchange(await codeFor(fake.person("ana", { push: true, pull: true })))

		fake.memberStatus = 403

		const failed = await refresh(body.refresh_token)

		fake.memberStatus = undefined

		expect(failed).toMatchObject({ status: 503, body: { error: "temporarily_unavailable" } })
		expect((await refresh(body.refresh_token)).status).toBe(200)
	})

	it("keys the grant on the GitHub user id, not the login", async () => {
		fake.ids.set("ana", 41)
		await exchange(await codeFor(fake.person("ana", { push: true, pull: true })))

		expect((await env.OAUTH_KV.list({ prefix: "grant:41:" })).keys).toHaveLength(1)
	})
})
