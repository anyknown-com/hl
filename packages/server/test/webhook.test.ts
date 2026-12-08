import { reset } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { catalogFiles } from "./catalog-files"
import type { FakeGitHub } from "./fake-github"
import { installFakeGitHub } from "./install-fake-github"
import { signedPush } from "./signed-push"
import { call } from "./worker"

let fake: FakeGitHub

beforeEach(async () => {
	fake = installFakeGitHub()
	await fake.push(catalogFiles)
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const head = async () => (await env.STUDIO_BUCKET.get("heads/anyknown-com/loop/main.json"))?.json()

describe("push webhook", () => {
	it("refuses a push with a bad signature and reads nothing", async () => {
		const response = await call("/api/github/webhook", {
			method: "POST",
			headers: { "x-github-event": "push", "x-hub-signature-256": `sha256=${"0".repeat(64)}` },
			body: JSON.stringify({ ref: "refs/heads/main", repository: { full_name: "anyknown-com/loop" } }),
		})

		expect(response.status).toBe(401)
		expect(globalThis.fetch).not.toHaveBeenCalled()
		expect(await head()).toBeUndefined()
	})

	it("reads the branch head from GitHub on a signed push, not the SHA in the payload", async () => {
		expect((await signedPush()).status).toBe(202)
		expect(await head()).toMatchObject({ head: { commit: fake.commit } })
	})

	it("ignores a push to another branch", async () => {
		expect((await signedPush("refs/heads/other")).status).toBe(202)
		expect(await head()).toBeUndefined()
	})
})
