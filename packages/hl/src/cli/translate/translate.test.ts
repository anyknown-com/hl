// @vitest-environment node
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { checkCatalog } from "../check/check-catalog"
import { loadConfig } from "../project/load-config"
import { readCatalog } from "../project/read-catalog"
import { translateProject } from "./translate-project"
import type { Batch, ModelClient } from "./types"

const fixture = fileURLToPath(new URL("../../../test-fixtures/app", import.meta.url))
const copies: string[] = []

const readJson = (file: string) => JSON.parse(readFileSync(file, "utf8"))

const writeJson = (file: string, json: unknown) => writeFileSync(file, JSON.stringify(json))

const editJson = (file: string, edit: (json: Record<string, unknown>) => void) => {
	const json = readJson(file)

	edit(json)
	writeJson(file, json)
}

const copyFixture = () => {
	const dir = mkdtempSync(join(tmpdir(), "hl-translate-"))

	cpSync(fixture, dir, { recursive: true })
	copies.push(dir)
	editJson(join(dir, "hl.config.json"), (config) => {
		config.locales = ["zh-Hant", "en", "ja", "ru"]
	})

	return dir
}

const problems = (dir: string) => {
	const config = loadConfig(join(dir, "hl.config.json"))

	return checkCatalog(config, readCatalog(config))
}

const echo = async (batch: Batch) => ({
	messages: batch.messages.map(({ key, versions }) => ({
		key,
		message: `${batch.targetLocale}: ${versions.en}`,
	})),
})

const batches = (ask: Mock<ModelClient>) => ask.mock.calls.map(([batch]) => batch)

beforeEach(() => {
	vi.spyOn(process.stdout, "write").mockReturnValue(true)
})

afterEach(() => {
	vi.restoreAllMocks()
	process.exitCode = undefined

	for (const dir of copies.splice(0)) rmSync(dir, { recursive: true, force: true })
})

describe("hl translate", () => {
	it("fills every locale that is not human, and check passes after", async () => {
		const dir = copyFixture()
		const ask = vi.fn<ModelClient>(echo)

		writeJson(join(dir, "catalog/_meta/glossary.json"), { Approvals: { ja: "承認" } })
		await translateProject(join(dir, "hl.config.json"), [], ask)

		const ruRoot = batches(ask).find((batch) => batch.targetLocale === "ru" && batch.namespace === "root")!

		expect(problems(dir)).toEqual([])
		expect(process.exitCode).toBeUndefined()
		expect(readJson(join(dir, "catalog/ru/pass/approvals.json"))).toEqual({
			title: "ru: Approvals",
			waiting: "ru: Waiting for {name} to approve",
		})
		expect(Object.keys(readJson(join(dir, "hl.lock.json")))).toEqual(["ja", "ru"])
		expect(ruRoot.targetPluralCategories.toSorted()).toEqual(["few", "many", "one", "other"])
		expect(ruRoot.messages.find(({ key }) => key === "firstDay")).toEqual({
			key: "firstDay",
			versions: { "zh-Hant": "第一天", en: "First day" },
			description: "The first day of a trial.",
		})
		expect(batches(ask).map((batch) => [batch.targetLocale, batch.glossary])).toContainEqual([
			"ja",
			{ Approvals: "承認" },
		])
	})

	it("retries a message with a wrong placeholder once, then leaves it out", async () => {
		const dir = copyFixture()

		const ask = vi.fn<ModelClient>(async (batch) => ({
			messages: (await echo(batch)).messages.map((entry) =>
				entry.key === "waiting" ? { ...entry, message: "Waiting for {nme}" } : entry,
			),
		}))

		await translateProject(join(dir, "hl.config.json"), ["ja"], ask)

		expect(ask).toHaveBeenCalledTimes(3)
		expect(batches(ask)[2]!.messages).toEqual([
			{
				key: "waiting",
				versions: { "zh-Hant": "等待 {name} 核准", en: "Waiting for {name} to approve" },
				rejected: 'arguments [nme] differ from the source [name] in "Waiting for {nme}"',
			},
		])
		expect(readJson(join(dir, "catalog/ja/pass/approvals.json"))).toEqual({ title: "ja: Approvals" })
		expect(process.stdout.write).toHaveBeenCalledWith(
			expect.stringContaining("approvals.json:waiting: arguments"),
		)
		expect(process.exitCode).toBe(1)
	})

	it("marks only the key whose human text changed as stale", async () => {
		const dir = copyFixture()
		const config = join(dir, "hl.config.json")
		const ask = vi.fn<ModelClient>(echo)

		await translateProject(config, [], echo)
		editJson(join(dir, "catalog/en/root.json"), (json) => {
			json.firstDay = "Day one"
		})
		await translateProject(config, [], ask)
		await translateProject(config, [], ask)

		expect(batches(ask).map((batch) => [batch.targetLocale, batch.messages.map(({ key }) => key)])).toEqual([
			["ja", ["firstDay"]],
			["ru", ["firstDay"]],
		])
		expect(readJson(join(dir, "catalog/ja/root.json")).firstDay).toBe("ja: Day one")
	})
})
