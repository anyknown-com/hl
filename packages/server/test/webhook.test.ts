import { sign } from "@octokit/webhooks-methods"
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

const POINTER = "heads/anyknown-com/loop/main.json"

const head = async () => (await env.STUDIO_BUCKET.get(POINTER))?.json()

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

	it("refuses a body over 1 MB before it checks the signature", async () => {
		const response = await call("/api/github/webhook", { method: "POST", body: "x".repeat(1024 * 1024 + 1) })

		expect(response.status).toBe(413)
	})

	it("ignores a replayed delivery, even with its signature spelled in capitals", async () => {
		const body = JSON.stringify({ ref: "refs/heads/main", repository: { full_name: "anyknown-com/loop" } })
		const signature = await sign(env.GITHUB_WEBHOOK_SECRET, body)

		const deliver = (spelled: string) =>
			call("/api/github/webhook", {
				method: "POST",
				headers: { "x-github-event": "push", "x-hub-signature-256": spelled },
				body,
			})

		await deliver(signature)
		await env.STUDIO_BUCKET.delete(POINTER)

		expect((await deliver(`sha256=${signature.slice(7).toUpperCase()}`)).status).toBe(202)
		expect(await head()).toBeUndefined()
	})

	it("ignores a push to another branch", async () => {
		expect((await signedPush("refs/heads/other")).status).toBe(202)
		expect(await head()).toBeUndefined()
	})
})
