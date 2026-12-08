import { reset } from "cloudflare:test"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { installFakeGitHub } from "./install-fake-github"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import { call, ORIGIN } from "./worker"

let cookie: string

beforeEach(async () => {
	const fake = installFakeGitHub()

	fake.members.add("ana")
	cookie = sessionCookie(await logIn(fake.person("ana", { push: true, pull: true })))
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const write = (headers: Record<string, string>, body = "{}") =>
	call("/api/set", { method: "POST", headers: { cookie, ...headers }, body })

describe("write guard", () => {
	it("refuses a write from another origin", async () => {
		const response = await write({ origin: "https://evil.example", "content-type": "application/json" })

		expect(response.status).toBe(403)
	})

	it("refuses a write without a JSON body", async () => {
		const response = await write({ origin: ORIGIN, "content-type": "text/plain" }, "key=value")

		expect(response.status).toBe(415)
	})

	it("lets a same-origin JSON write reach the route", async () => {
		const response = await write({ origin: ORIGIN, "content-type": "application/json" })

		expect(response.status).toBe(400)
	})
})
