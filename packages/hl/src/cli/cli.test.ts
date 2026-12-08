// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { afterEach, describe, expect, it } from "vitest"
import { build } from "./commands/build"
import { checkCatalog } from "./check/check-catalog"
import { loadConfig } from "./project/load-config"
import { readCatalog } from "./project/read-catalog"

const fixture = fileURLToPath(new URL("../../test-fixtures/app", import.meta.url))
const hlIndex = fileURLToPath(new URL("../index.ts", import.meta.url))
const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc")
const swiftTests = fileURLToPath(new URL("../../../../swift/Tests/HLAccessorTests", import.meta.url))
const copies: string[] = []

const copyFixture = () => {
	const dir = mkdtempSync(join(tmpdir(), "hl-fixture-"))

	cpSync(fixture, dir, { recursive: true })
	copies.push(dir)

	return dir
}

const editJson = (file: string, edit: (json: Record<string, unknown>) => void) => {
	const json = JSON.parse(readFileSync(file, "utf8"))

	edit(json)
	writeFileSync(file, JSON.stringify(json))
}

const problems = (dir: string) => {
	const config = loadConfig(join(dir, "hl.config.json"))

	return checkCatalog(config, readCatalog(config))
}

const readTree = (dir: string): Record<string, string> =>
	Object.fromEntries(
		readdirSync(dir, { recursive: true, withFileTypes: true })
			.filter((entry) => entry.isFile())
			.map((entry) => join(entry.parentPath, entry.name))
			.map((path) => [relative(dir, path), readFileSync(path, "utf8")]),
	)

afterEach(() => {
	for (const dir of copies.splice(0)) rmSync(dir, { recursive: true, force: true })
})

describe("hl check", () => {
	it("passes the fixture", () => {
		expect(problems(copyFixture())).toEqual([])
	})

	it("reports each class of problem", () => {
		const dir = copyFixture()
		const file = (path: string) => relative(process.cwd(), join(dir, "catalog", path))

		editJson(join(dir, "catalog/en/root.json"), (json) => {
			delete json.firstDay
			json.extra = "Extra"
			json.days = "{count"
			json.greeting = "Hello, {who}"
		})
		editJson(join(dir, "catalog/zh-Hant/root.json"), (json) => {
			json["zone/Europe/Paris"] = "{city}"
		})
		editJson(join(dir, "catalog/_meta/root.json"), (json) => {
			json.maps = ["zone", "city"]
		})

		expect(problems(dir)).toEqual([
			`${file("_meta/root.json")}:city: map prefix matches no key`,
			`${file("en/root.json")}:days: syntax error: Expected "}" at position 6`,
			`${file("en/root.json")}:extra: not in the source locale`,
			`${file("en/root.json")}:firstDay: missing`,
			`${file("en/root.json")}:greeting: arguments [who] differ from the source [name, period]`,
			`${file("en/root.json")}:zone/Europe/Paris: missing`,
			`${file("zh-Hant/root.json")}:zone/Europe/Paris: a map entry cannot take arguments`,
		])
	})
})

describe("hl build", () => {
	it("writes the same bytes twice, stamped with the catalog commit time", () => {
		const dir = copyFixture()
		const config = join(dir, "hl.config.json")
		const env = { ...process.env, GIT_COMMITTER_DATE: "2026-12-01T08:00:00+08:00" }

		const git = (...args: string[]) =>
			execFileSync(
				"git",
				["-c", "user.name=hl", "-c", "user.email=hl@example.com", "-c", "commit.gpgsign=false", ...args],
				{ cwd: dir, env, stdio: "ignore" },
			)

		git("init")
		git("add", "-A")
		git("commit", "-m", "catalog")
		build({ config })

		const first = readTree(join(dir, "dist"))

		build({ config })

		const web = JSON.parse(first["web/build.json"]!)
		const en = first["web/bundled/en.json"]!

		expect(readTree(join(dir, "dist"))).toEqual(first)
		expect(web.builtAt).toBe("2026-12-01T00:00:00.000Z")
		expect(web.locales.en).toBe(createHash("sha256").update(en).digest("hex").slice(0, 16))
		expect(first[`web/v/${web.locales.en}/en.json`]).toBe(en)
		expect(Object.keys(JSON.parse(first["mac/bundled/en.json"]!).messages)).toEqual([
			"pass/approvals.title",
			"pass/approvals.waiting",
		])
	})

	it("stamps the build time when no commit touches the catalog", () => {
		const dir = copyFixture()
		const before = Date.now()

		build({ config: join(dir, "hl.config.json") })

		const web = JSON.parse(readFileSync(join(dir, "dist/web/build.json"), "utf8"))

		expect(Date.parse(web.builtAt)).toBeGreaterThanOrEqual(before - 1000)
	})
})

describe("TypeScript accessors", () => {
	it("typecheck against the real Hl type", () => {
		const dir = copyFixture()

		build({ config: join(dir, "hl.config.json"), builtAt: "2026-12-01T00:00:00Z" })
		writeFileSync(
			join(dir, "tsconfig.json"),
			JSON.stringify({
				compilerOptions: {
					target: "ES2022",
					module: "ESNext",
					moduleResolution: "bundler",
					lib: ["ES2023", "DOM"],
					types: [],
					strict: true,
					noUnusedLocals: true,
					noUnusedParameters: true,
					verbatimModuleSyntax: true,
					skipLibCheck: true,
					noEmit: true,
					paths: { "@anyknown/hl": [hlIndex] },
				},
				files: ["usage.ts"],
			}),
		)

		const result = spawnSync(process.execPath, [tsc, "-p", dir], { encoding: "utf8" })

		expect(result.stdout).toBe("")
		expect(result.status).toBe(0)
	})
})

describe("Swift accessors", () => {
	it("match the files that the Swift accessor tests compile", async () => {
		const dir = copyFixture()

		build({ config: join(dir, "hl.config.json"), builtAt: "2026-12-01T00:00:00Z" })

		const snapshots = ["L", "bundled"].flatMap((folder) =>
			Object.entries(readTree(join(dir, "dist/apple", folder))).map(([name, content]) =>
				expect(content).toMatchFileSnapshot(join(swiftTests, folder, name)),
			),
		)

		await Promise.all(snapshots)
	})
})
