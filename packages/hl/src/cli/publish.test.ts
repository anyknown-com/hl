// @vitest-environment node
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { build } from "./commands/build"
import { publish } from "./commands/publish"
import { rollback } from "./commands/rollback"

const fixture = fileURLToPath(new URL("../../test-fixtures/app", import.meta.url))
const prefix = "/bucket/fixture/web/"
let dir = ""
let objects = new Map<string, { body: string; headers: Headers }>()
let puts: { key: string; cacheControl: string | null; contentType: string | null }[] = []

const bucket = async (request: Request) => {
	const key = new URL(request.url).pathname.slice(prefix.length)
	const object = objects.get(key)

	if (request.method === "PUT") {
		objects.set(key, { body: await request.text(), headers: request.headers })
		puts.push({
			key,
			cacheControl: request.headers.get("cache-control"),
			contentType: request.headers.get("content-type"),
		})

		return new Response(null)
	}

	return object === undefined ? new Response(null, { status: 404 }) : new Response(object.body)
}

const config = () => join(dir, "hl.config.json")
const remote = (key: string) => JSON.parse(objects.get(key)!.body)

const buildFixture = async (builtAt: string) => {
	await build({ config: config(), builtAt })
	puts = []
}

beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), "hl-publish-"))
	cpSync(fixture, dir, { recursive: true })
	objects = new Map()

	const file = config()
	const json = JSON.parse(readFileSync(file, "utf8"))

	json.targets.web.bucket = "bucket"
	writeFileSync(file, JSON.stringify(json))
	vi.stubGlobal("fetch", bucket)
	vi.stubEnv("AWS_ACCESS_KEY_ID", "id")
	vi.stubEnv("AWS_SECRET_ACCESS_KEY", "secret")
	vi.stubEnv("AWS_ENDPOINT_URL_S3", "http://s3.test/")
	vi.spyOn(process.stdout, "write").mockReturnValue(true)
})

afterEach(() => {
	vi.unstubAllGlobals()
	vi.unstubAllEnvs()
	vi.restoreAllMocks()
	rmSync(dir, { recursive: true, force: true })
})

describe("hl publish", () => {
	it("uploads bundles, then versions.json, then manifest.json, and skips an unchanged build", async () => {
		await buildFixture("2026-12-01T00:00:00Z")
		await publish({ config: config(), target: "web" })

		const built = JSON.parse(readFileSync(join(dir, "dist/web/build.json"), "utf8"))
		const bundles = Object.entries(built.locales).map(([locale, hash]) => `v/${hash}/${locale}.json`)
		const json = "application/json"

		const bundlePuts = bundles.map((key) => ({
			key,
			cacheControl: "public, max-age=31536000, immutable",
			contentType: json,
		}))

		expect(puts).toHaveLength(bundles.length + 2)
		expect(puts.slice(0, -2)).toEqual(expect.arrayContaining(bundlePuts))
		expect(puts.slice(-2)).toEqual([
			{ key: "versions.json", cacheControl: "no-store", contentType: json },
			{
				key: "manifest.json",
				cacheControl: "public, max-age=60, stale-while-revalidate=86400",
				contentType: json,
			},
		])
		expect(objects.get(bundles[0]!)!.body).toBe(readFileSync(join(dir, "dist/web", bundles[0]!), "utf8"))
		expect(remote("manifest.json")).toEqual({ version: 1, published: expect.any(String), ...built })
		expect(remote("versions.json")).toEqual([remote("manifest.json")])

		puts = []
		await publish({ config: config(), target: "web" })

		expect(puts).toEqual([])
	})

	it("uploads nothing for a locale that is not a plain name or a bundle that is not JSON", async () => {
		await buildFixture("2026-12-01T00:00:00Z")

		const out = join(dir, "dist/web")
		const built = JSON.parse(readFileSync(join(out, "build.json"), "utf8"))
		const [locale, hash] = Object.entries<string>(built.locales)[0]!
		const locales = { ...built.locales, "../../page": hash }

		writeFileSync(join(out, "page.json"), readFileSync(join(out, `v/${hash}/${locale}.json`)))
		writeFileSync(join(out, "build.json"), JSON.stringify({ ...built, locales }))
		await expect(publish({ config: config(), target: "web" })).rejects.toThrow("build.json")

		writeFileSync(join(out, "build.json"), JSON.stringify(built))
		writeFileSync(join(out, `v/${hash}/${locale}.json`), "<script>alert(1)</script>")
		await expect(publish({ config: config(), target: "web" })).rejects.toThrow("is not an hl bundle")
		expect(puts).toEqual([])
	})
})

describe("hl rollback", () => {
	it("writes the manifest of an earlier version", async () => {
		await buildFixture("2026-12-01T00:00:00Z")
		await publish({ config: config(), target: "web" })

		const first = remote("manifest.json")

		await buildFixture("2026-12-02T00:00:00Z")
		await publish({ config: config(), target: "web" })

		expect(remote("manifest.json").version).toBe(2)

		await rollback({ config: config(), target: "web", to: "1" })

		expect(remote("manifest.json")).toEqual(first)
		expect(remote("versions.json")).toHaveLength(2)
	})
})
