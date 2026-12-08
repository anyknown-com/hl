import { createExecutionContext, reset } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, describe, expect, it } from "vitest"
import worker from "../src"
import { call, ORIGIN } from "./worker"

const BUNDLE = "app/web/v/0123456789abcdef/en.json"

const MANIFEST = "app/web/manifest.json"

const PUBLIC = {
	"access-control-allow-origin": "*",
	"access-control-expose-headers": "ETag",
	"content-security-policy": "sandbox; default-src 'none'",
	vary: "X-Forwarded-Proto",
	"x-content-type-options": "nosniff",
	"strict-transport-security": "max-age=63072000; includeSubDomains",
}

const put = (key: string, cacheControl: string) =>
	env.PUBLIC_BUCKET.put(key, JSON.stringify({ builtAt: "2026-12-01T00:00:00.000Z", messages: {} }), {
		httpMetadata: { cacheControl, contentType: "application/json" },
	})

afterEach(async () => {
	await reset()
})

describe("bundles in worker mode", () => {
	it("serves a hashed bundle with its own immutable caching and the public headers", async () => {
		await put(BUNDLE, "public, max-age=31536000, immutable")

		const response = await call(`/${BUNDLE}`)

		expect(response.status).toBe(200)
		expect(Object.fromEntries(response.headers)).toMatchObject({
			...PUBLIC,
			"cache-control": "public, max-age=31536000, immutable",
			"content-type": "application/json",
		})
		expect(response.headers.get("etag")).toMatch(/^".+"$/)
		expect(await response.json()).toEqual({ builtAt: "2026-12-01T00:00:00.000Z", messages: {} })
	})

	it("answers 304 to a manifest request with its ETag, and allows If-None-Match from any origin", async () => {
		await put(MANIFEST, "public, max-age=60, stale-while-revalidate=86400")

		const etag = (await call(`/${MANIFEST}`)).headers.get("etag")!
		const again = await call(`/${MANIFEST}`, { headers: { "if-none-match": etag } })

		const preflight = await call(`/${MANIFEST}`, {
			method: "OPTIONS",
			headers: { origin: "https://app.example", "access-control-request-headers": "if-none-match" },
		})

		expect(again.status).toBe(304)
		expect(Object.fromEntries(again.headers)).toMatchObject({
			...PUBLIC,
			"cache-control": "public, max-age=60, stale-while-revalidate=86400",
			etag,
		})
		expect(preflight.status).toBe(204)
		expect(preflight.headers.get("access-control-allow-headers")).toBe("If-None-Match")
	})

	it("leaves bundle paths to the bucket host in edge mode", async () => {
		await put(BUNDLE, "public, max-age=31536000, immutable")

		const request = new Request(`${ORIGIN}/${BUNDLE}`)
		const response = await worker.fetch(request, { ...env, BUNDLES: "edge" }, createExecutionContext())

		expect(response.status).toBe(404)
		expect(response.headers.get("cache-control")).toBe("no-store")
	})
})
