import { createExecutionContext } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, describe, expect, it, vi } from "vitest"
import worker from "../src"
import { ORIGIN } from "./worker"

afterEach(() => {
	vi.restoreAllMocks()
})

describe("secrets", () => {
	it("answers 500 to every request, logs the name and writes nothing while TOKEN_KEY is too short", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => undefined)
		const request = new Request(`${ORIGIN}/studio/login`)
		const response = await worker.fetch(request, { ...env, TOKEN_KEY: "short" }, createExecutionContext())

		expect(response.status).toBe(500)
		expect(log).toHaveBeenCalledWith(expect.stringContaining("TOKEN_KEY"))
		expect((await env.OAUTH_KV.list()).keys).toEqual([])
	})
})
