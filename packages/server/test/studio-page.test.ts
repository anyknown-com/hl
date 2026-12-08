import { reset } from "cloudflare:test"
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

describe("studio page", () => {
	it("sends a visitor without a session to the login", async () => {
		const response = await call("/studio")

		expect(response.status).toBe(302)
		expect(response.headers.get("location")).toBe("/studio/login")
	})

	it("serves the studio with the user's login, access and repo", async () => {
		fake.members.add("ana")

		const cookie = sessionCookie(await logIn(fake.person("ana", { push: false, pull: true })))
		const page = await (await call("/studio", { headers: { cookie } })).text()

		expect(page).toContain(
			'<body data-login="ana" data-access="read" data-repo="anyknown-com/loop" data-branch="main">',
		)
		expect(page).toContain('<script type="module">')
	})
})
