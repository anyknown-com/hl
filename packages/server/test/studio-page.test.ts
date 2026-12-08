import { createExecutionContext, reset } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { FakeGitHub } from "./fake-github"
import { installFakeGitHub } from "./install-fake-github"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import worker from "../src"
import { call } from "./worker"

let fake: FakeGitHub

beforeEach(() => {
	fake = installFakeGitHub()
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

describe("studio page", () => {
	it("sends a visitor without a session to the login, from the jobs pages too", async () => {
		const paths = ["/studio", "/studio/jobs", "/studio/jobs/0mxf5ji7i-09962f4c"]
		const responses = await Promise.all(paths.map((path) => call(path)))

		expect(responses.map(({ status }) => status)).toEqual([302, 302, 302])
		expect(responses.map(({ headers }) => headers.get("location"))).toEqual(Array(3).fill("/studio/login"))
	})

	it("serves the studio with the user's login, access and repo", async () => {
		fake.members.add("ana")

		const cookie = sessionCookie(await logIn(fake.person("ana", { push: false, pull: true })))
		const page = await (await call("/studio", { headers: { cookie } })).text()

		expect(page).toMatch(
			/<body\s+data-login="ana"\s+data-access="read"\s+data-repo="anyknown-com\/loop"\s+data-branch="main"\s+data-translates="true"\s*>/,
		)
		expect(page).toContain('<script type="module" nonce="')
		expect((await call("/studio/jobs", { headers: { cookie } })).status).toBe(200)
		expect((await call("/studio/jobs/0mxf5ji7i-09962f4c", { headers: { cookie } })).status).toBe(200)
	})

	it("sends a nonce policy without inline scripts, and no-store, on the studio and the API", async () => {
		fake.members.add("ana")

		const cookie = sessionCookie(await logIn(fake.person("ana", { push: false, pull: true })))
		const studio = await call("/studio", { headers: { cookie } })
		const api = await call("/api/me", { headers: { cookie } })
		const policy = studio.headers.get("content-security-policy") ?? ""
		const nonce = policy.match(/script-src 'nonce-([^']+)'/)?.[1]

		const hardened = {
			"x-content-type-options": "nosniff",
			"referrer-policy": "no-referrer",
			"cache-control": "no-store",
			"strict-transport-security": "max-age=63072000; includeSubDomains",
		}

		expect(await studio.text()).toContain(`<script type="module" nonce="${nonce}">`)
		expect(policy).toContain("frame-ancestors 'none'")
		expect(policy).not.toContain("unsafe-inline")
		expect(Object.fromEntries(studio.headers)).toMatchObject(hardened)
		expect(Object.fromEntries(api.headers)).toMatchObject(hardened)
	})

	it("sends plain HTTP to HTTPS before anything else runs", async () => {
		const ctx = createExecutionContext()
		const response = await worker.fetch(new Request("http://hl.anyknown.com/studio/login?x=1"), env, ctx)

		expect(response.status).toBe(301)
		expect(response.headers.get("location")).toBe("https://hl.anyknown.com/studio/login?x=1")
		expect(response.headers.get("set-cookie")).toBeNull()
	})
})
