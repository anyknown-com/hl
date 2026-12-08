// @vitest-environment node
import type Anthropic from "@anthropic-ai/sdk"
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { type Mock, afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { checkProject } from "../../core/check/check-project"
import { problemLine } from "../../core/check/problem-line"
import { DEFAULT_MODEL, NO_USAGE } from "../../core/translate/constants"
import { directClient } from "../../core/translate/direct-client"
import type { Answer, Batch, BatchMessage } from "../../core/translate/types"
import { translate } from "../commands/translate"
import { loadConfig } from "../project/load-config"
import { readProject } from "../project/read-project"
import { claudeClient } from "./claude-client"

type AskOne = (batch: Batch) => Promise<Answer>

type Change = (message: string, entry: BatchMessage, batch: Batch) => string

type Params = { system: unknown[]; messages: { content: string }[] }

type Request = { custom_id: string; params: Params }

type Stream = (params: Params) => { finalMessage: () => Promise<unknown> }

type Create = (body: { requests: Request[] }) => Promise<{ id: string }>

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
	const { root, config } = loadConfig(join(dir, "hl.config.json"))

	return checkProject({ config, files: readProject(root, config) })
}

const echoed = (batch: Batch, change: Change = (message) => message) => ({
	messages: batch.messages.map((entry) => ({
		key: entry.key,
		message: change(`${batch.targetLocale}: ${entry.versions.en}`, entry, batch),
	})),
})

const answering = (change?: Change) =>
	vi.fn<AskOne>(async (batch) => ({ translation: echoed(batch, change), usage: NO_USAGE }))

const echo = directClient(answering())

const batches = (ask: Mock<AskOne>) => ask.mock.calls.map(([batch]) => batch)

const reply = ({ messages }: Params) => ({
	stop_reason: "end_turn",
	content: [{ type: "text", text: JSON.stringify(echoed(JSON.parse(messages[0]!.content))) }],
	usage: {
		input_tokens: 100,
		cache_creation_input_tokens: 10,
		cache_read_input_tokens: 50,
		output_tokens: 20,
	},
})

const fakeClaude = (failures: Record<string, Record<string, string>> = {}) => {
	const created = new Map<string, Request[]>()
	const stream = vi.fn<Stream>((params) => ({ finalMessage: async () => reply(params) }))

	const create = vi.fn<Create>(async ({ requests }) => {
		const id = `b${created.size}`

		created.set(id, requests)

		return { id }
	})

	const retrieve = async (id: string) => ({
		id,
		processing_status: "ended",
		request_counts: { processing: 0, succeeded: created.get(id)!.length },
	})

	const results = async (id: string) =>
		created
			.get(id)!
			.toReversed()
			.map(({ custom_id, params }) => {
				const failure = failures[id]?.[custom_id]

				return {
					custom_id,
					result: failure === undefined ? { type: "succeeded", message: reply(params) } : { type: failure },
				}
			})

	const anthropic = { beta: { messages: { stream, batches: { create, retrieve, results } } } }

	return { anthropic: anthropic as unknown as Anthropic, stream, create }
}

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
		const ask = answering()

		writeJson(join(dir, "catalog/_meta/glossary.json"), { Approvals: { ja: "承認" } })
		await translate({ config: join(dir, "hl.config.json") }, directClient(ask))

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

	it("sends the style note of a locale only with the requests for that locale", async () => {
		const dir = copyFixture()
		const ask = answering()

		writeJson(join(dir, "catalog/_meta/style.json"), { ja: "Use the polite form." })
		await translate({ config: join(dir, "hl.config.json") }, directClient(ask))

		const styles = new Set(batches(ask).map((batch) => `${batch.targetLocale}: ${batch.style}`))

		expect(styles).toEqual(new Set(["ja: Use the polite form.", "ru: undefined"]))
		expect(problems(dir)).toEqual([])
	})

	it("retries a message with a wrong placeholder once, then leaves it out", async () => {
		const dir = copyFixture()

		const ask = answering((message, { key }) => (key === "waiting" ? "Waiting for {nme}" : message))

		await translate({ config: join(dir, "hl.config.json"), locales: ["ja"] }, directClient(ask))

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
		const ask = answering()

		await translate({ config }, echo)
		editJson(join(dir, "catalog/en/root.json"), (json) => {
			json.firstDay = "Day one"
		})
		await translate({ config }, directClient(ask))
		await translate({ config }, directClient(ask))

		expect(batches(ask).map((batch) => [batch.targetLocale, batch.messages.map(({ key }) => key)])).toEqual([
			["ja", ["firstDay"]],
			["ru", ["firstDay"]],
		])
		expect(readJson(join(dir, "catalog/ja/root.json")).firstDay).toBe("ja: Day one")
	})

	it("retries an empty message, and check reports one", async () => {
		const dir = copyFixture()

		const ask = answering((message, { key, rejected }) =>
			key === "title" && rejected === undefined ? "" : message,
		)

		await translate({ config: join(dir, "hl.config.json"), locales: ["ja"] }, directClient(ask))
		editJson(join(dir, "catalog/en/pass/approvals.json"), (json) => {
			json.title = " "
		})

		expect(batches(ask)[2]!.messages.map(({ rejected }) => rejected)).toEqual(['empty in ""'])
		expect(readJson(join(dir, "catalog/ja/pass/approvals.json")).title).toBe("ja: Approvals")
		expect(problems(dir).map(problemLine)).toEqual([
			"catalog/en/pass/approvals.json:title: empty",
			"catalog/ru/pass/approvals.json:title: missing",
			"catalog/ru/pass/approvals.json:waiting: missing",
			"catalog/ru/root.json:days: missing",
			"catalog/ru/root.json:firstDay: missing",
			"catalog/ru/root.json:greeting: missing",
			"catalog/ru/root.json:settings.title: missing",
			"catalog/ru/root.json:zone/America/New_York: missing",
			"catalog/ru/root.json:zone/Asia/Taipei: missing",
		])
	})

	it("keeps the edge spaces of en in a language that puts spaces between words, but for an elision", async () => {
		const dir = copyFixture()
		const ask = answering((message) => message.trimEnd())

		editJson(join(dir, "catalog/en/pass/approvals.json"), (json) => {
			json.waiting = "Waiting for {name} "
		})
		await translate({ config: join(dir, "hl.config.json") }, directClient(ask))
		editJson(join(dir, "catalog/en/pass/approvals.json"), (json) => {
			json.title = " and "
		})
		editJson(join(dir, "catalog/ru/pass/approvals.json"), (json) => {
			json.title = " e l'"
			json.waiting = "ru: Waiting for {name}"
		})

		expect(readJson(join(dir, "catalog/ja/pass/approvals.json")).waiting).toBe("ja: Waiting for {name}")
		expect(process.stdout.write).toHaveBeenCalledWith(
			expect.stringContaining(
				'approvals.json:waiting: trailing whitespace differs from en in "ru: Waiting for {name}"',
			),
		)
		expect(problems(dir).map(problemLine)).toEqual([
			"catalog/ru/pass/approvals.json:waiting: trailing whitespace differs from en",
		])
	})
})

const config = (dir: string) => ({ config: join(dir, "hl.config.json") })

const sent = (request: Request): Batch => JSON.parse(request.params.messages[0]!.content)

describe("hl translate through Claude", () => {
	it("calls Claude directly up to the batch threshold, with the system prompt cached", async () => {
		const dir = copyFixture()
		const claude = fakeClaude()

		await translate(config(dir), claudeClient(DEFAULT_MODEL, 4, claude.anthropic))

		expect(claude.stream).toHaveBeenCalledTimes(4)
		expect(claude.create).not.toHaveBeenCalled()
		expect(claude.stream.mock.calls[0]![0].system).toEqual([
			expect.objectContaining({ cache_control: { type: "ephemeral" } }),
		])
		expect(problems(dir)).toEqual([])
		expect(process.stdout.write).toHaveBeenLastCalledWith(
			"usage: 400 input, 40 cache write, 200 cache read, 80 output tokens\n",
		)
	})

	it("sends a larger run as one batch, matches results by custom_id, and retries many failures in a second batch", async () => {
		const dir = copyFixture()
		const claude = fakeClaude({ b0: { "0": "errored", "1": "expired" } })

		await translate(config(dir), claudeClient(DEFAULT_MODEL, 1, claude.anthropic))

		const [first, second] = claude.create.mock.calls.map(([{ requests }]) => requests)

		expect(claude.stream).not.toHaveBeenCalled()
		expect([first!.length, second!.length]).toEqual([4, 2])
		expect(second!.map(sent)).toEqual(
			first!
				.slice(0, 2)
				.map(sent)
				.map((batch) => ({
					...batch,
					messages: batch.messages.map((message) => ({ ...message, rejected: "not returned" })),
				})),
		)
		expect(first![0]!.params.system).toEqual([
			expect.objectContaining({ cache_control: { type: "ephemeral", ttl: "1h" } }),
		])
		expect(process.stdout.write).toHaveBeenCalledWith("batch b0: ended, 4 succeeded\n")
		expect(problems(dir)).toEqual([])
	})

	it("retries a few failed batch results directly", async () => {
		const dir = copyFixture()
		const claude = fakeClaude({ b0: { "2": "canceled" } })

		await translate(config(dir), claudeClient(DEFAULT_MODEL, 3, claude.anthropic))

		expect(claude.create).toHaveBeenCalledTimes(1)
		expect(claude.stream).toHaveBeenCalledTimes(1)
		expect(problems(dir)).toEqual([])
	})
})
