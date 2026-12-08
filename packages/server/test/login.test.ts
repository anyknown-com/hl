import { reset } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { FakeGitHub } from "./fake-github"
import { installFakeGitHub } from "./install-fake-github"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import { call } from "./worker"

let fake: FakeGitHub

beforeEach(() => {
	fake = installFakeGitHub()
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const me = async (cookie: string) => (await call("/api/me", { headers: { cookie } })).json()

describe("studio login", () => {
	it("lets an org member who can push in as a writer, with only a random id in the cookie", async () => {
		fake.members.add("ana")

		const response = await logIn(fake.person("ana", { push: true, pull: true }))
		const cookie = response.headers.getSetCookie().find((value) => value.startsWith("__Host-hl-session="))!
		const stored = await env.OAUTH_KV.list({ prefix: "session:" })
		const sealed = await env.OAUTH_KV.get(stored.keys[0].name)

		expect(response.status).toBe(302)
		expect(response.headers.get("location")).toBe("/studio")
		expect(cookie).toMatch(/^__Host-hl-session=[\da-f-]{36};/)
		expect(cookie.split("; ").slice(2)).toEqual(["Path=/", "HttpOnly", "Secure", "SameSite=Lax"])
		expect(sealed).not.toContain("ghu_")
		expect(await me(sessionCookie(response))).toEqual({ login: "ana", access: "write" })
	})

	it("lets a listed login who can only read in as a reader", async () => {
		const response = await logIn(fake.person("listed", { push: false, pull: true }))

		expect(await me(sessionCookie(response))).toEqual({ login: "listed", access: "read" })
	})

	it("refuses a login outside the org and the list", async () => {
		const response = await logIn(fake.person("eve", { push: true, pull: true }))

		expect(response.status).toBe(403)
		expect(sessionCookie(response)).toBe("")
	})

	it("limits how often one address can start a login", async () => {
		const headers = { "cf-connecting-ip": "198.51.100.7" }
		const starts = await Promise.all(Array.from({ length: 41 }, () => call("/studio/login", { headers })))
		const statuses = starts.map(({ status }) => status)

		expect(statuses).toContain(302)
		expect(statuses).toContain(429)
	})

	it("refuses a callback without the browser's login cookie", async () => {
		fake.members.add("ana")

		const start = await call("/studio/login")
		const state = new URL(start.headers.get("location")!).searchParams.get("state")
		const response = await call(`/oauth/github/callback?code=${fake.person("ana")}&state=${state}`)

		expect(response.status).toBe(400)
	})

	it("drops the session of a member removed from the org at the next token refresh", async () => {
		fake.members.add("ana")

		const cookie = sessionCookie(await logIn(fake.person("ana", { push: true, pull: true })))
		const later = Date.now() + 8 * 60 * 60 * 1000

		fake.members.delete("ana")
		vi.spyOn(Date, "now").mockReturnValue(later)

		const response = await call("/api/me", { headers: { cookie } })

		expect(fake.refreshes).toBe(1)
		expect(response.status).toBe(401)
		expect((await env.OAUTH_KV.list({ prefix: "session:" })).keys).toEqual([])
	})
})
