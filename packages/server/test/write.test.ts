import { reset, runInDurableObject } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { SERVER_TRANSLATIONS_PER_DAY, SERVER_USAGE_KEY } from "../src/write/constants"
import type { FakeClaude } from "./fake-claude"
import type { FakeGitHub } from "./fake-github"
import { installFakes } from "./install-fakes"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import { call, ORIGIN } from "./worker"
import { config, en, writeFiles } from "./write-files"

let github: FakeGitHub
let claude: FakeClaude
let cookie: string

beforeEach(async () => {
	;({ github, claude } = installFakes())
	github.members.add("ana")
	github.members.add("bo")
	await github.push(writeFiles)
	cookie = sessionCookie(await logIn(github.person("ana", { push: true, pull: true })))
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const post = async (path: string, body: object, as = cookie) => {
	const headers = { cookie: as, origin: ORIGIN, "content-type": "application/json" }
	const response = await call(path, { method: "POST", headers, body: JSON.stringify(body) })

	return { status: response.status, body: await response.json().catch(() => undefined) }
}

const setTitle = () => post("/api/set", { messages: { "app.title": { en: "Mailbox" } } })

const keepTitle = () => post("/api/set", { messages: { "app.title": { en: "Inbox" } } })

const read = (path: string) => JSON.parse(github.files.get(path)!)

const withGreet = (greet: string) => JSON.stringify({ ...en, greet })

const problem = (file: string, key: string, issue: string) => ({
	status: 422,
	body: { problems: [{ file, key, issue }] },
})

describe("writes", () => {
	it("commits the change, its translations, the lock and the outputs as one commit by the user", async () => {
		const before = github.commit
		const response = await setTitle()
		const { parents, date } = github.git.commitOf(github.commit)!
		const url = `https://github.com/anyknown-com/loop/commit/${github.commit}`

		expect(response).toEqual({
			status: 200,
			body: {
				commit: github.commit,
				url,
				translated: { de: 1 },
				job: { id: expect.any(String), cost: 0.003 },
			},
		})
		expect(parents).toEqual([before])
		expect(github.writers).toEqual(["ana"])
		expect(read("i18n/en/app.json").title).toBe("Mailbox")
		expect(read("i18n/de/app.json")).toMatchObject({ title: "de: Mailbox", greet: "Hallo {name}" })
		expect(Object.keys(read("hl.lock.json").de)).toEqual(["app.greet", "app.title", "app.zone/a"])
		expect(date).toMatch(/T\d\d:\d\d:\d\dZ$/)
		expect(read("dist/build.json").builtAt).toBe(new Date(date!).toISOString())
		expect(github.files.has("dist/v/0000000000000000/en.json")).toBe(false)
		expect(github.files.get("src/messages.gen.ts")).toContain("greet: message<{ name: string }>")
	})

	it("puts the same change on a new head without rebuilding when main moved outside the owned paths", async () => {
		github.git.beforeRefUpdate.push(() => github.push({ "README.md": "moved" }))

		expect((await setTitle()).status).toBe(200)
		expect(claude.calls).toBe(1)
		expect(github.files.get("README.md")).toBe("moved")
		expect(read("i18n/de/app.json").title).toBe("de: Mailbox")
	})

	it("rebuilds on the new head when main moved inside the owned paths", async () => {
		const greet = JSON.stringify({ ...en, greet: "Hi {name}" })

		github.git.beforeRefUpdate.push(() => github.push({ "i18n/en/app.json": greet, "README.md": "moved" }))

		expect((await setTitle()).status).toBe(200)
		expect(claude.calls).toBe(2)
		expect(github.files.get("README.md")).toBe("moved")
		expect(read("dist/bundled/en.json").messages).toMatchObject({
			"app.greet": "Hi {name}",
			"app.title": "Mailbox",
		})
	})

	it("answers 409 when main moves again before the retry lands", async () => {
		const move = (text: string) => () => github.push({ "README.md": text })

		github.git.beforeRefUpdate.push(move("one"), move("two"))

		expect(await setTitle()).toEqual({ status: 409, body: { error: "conflict" } })
		expect(github.files.get("README.md")).toBe("two")
		expect(read("i18n/en/app.json").title).toBe("Inbox")
	})

	it("refuses a change to an accessor's arguments before it spends on translation", async () => {
		const response = await post("/api/set", { messages: { "app.greet": { en: "Hello {who}" } } })
		const issue = "changes the accessor from { name: string } to { who: string }"

		expect(response).toEqual(problem("i18n/en/app.json", "greet", issue))
		expect(claude.calls).toBe(0)
		expect(github.writers).toEqual([])
	})

	it("refuses a message in a translated locale", async () => {
		const response = await post("/api/set", { messages: { "app.title": { de: "Briefe" } } })

		expect(response).toEqual(
			problem("i18n/de/app.json", "title", "hl translates this locale; set a human-written one"),
		)
	})

	it("refuses a write from a user who cannot push", async () => {
		const reader = sessionCookie(await logIn(github.person("bo", { push: false, pull: true })))

		expect((await post("/api/set", { messages: { "app.title": { en: "Mailbox" } } }, reader)).status).toBe(
			403,
		)
		expect(github.writers).toEqual([])
	})

	it("removes a map entry with its translations, description and lock entry, and refuses a key with an accessor", async () => {
		const issue = "code may call this key; only a map entry can be removed here"

		expect((await post("/api/remove", { keys: ["app.zone/a"] })).status).toBe(200)
		expect(read("i18n/de/app.json")).not.toHaveProperty("zone/a")
		expect(read("i18n/_meta/app.json")).toEqual({ maps: ["zone"], descriptions: {} })
		expect(Object.keys(read("hl.lock.json").de)).toEqual(["app.greet"])
		expect(await post("/api/remove", { keys: ["app.title"] })).toEqual(
			problem("i18n/en/app.json", "title", issue),
		)
	})

	it("refuses to write on a tree that GitHub listed only in part", async () => {
		github.truncatedTrees = true

		expect((await setTitle()).status).toBe(500)
		expect(github.writers).toEqual([])
	})

	it("refuses a key with a character that keys do not use", async () => {
		const key = "app.a\n\nCo-authored-by: Bo <2+bo@users.noreply.github.com>"
		const issue = "a key is <namespace>.<name> of letters, digits, _ and -, joined by / or ."

		expect(await post("/api/set", { messages: { [key]: { en: "x" } } })).toEqual({
			status: 422,
			body: { problems: [{ file: "i18n", key, issue }] },
		})
		expect(github.writers).toEqual([])
	})

	it("refuses a reorder of arguments that changes a Swift accessor", async () => {
		const swift = { ...config, targets: { web: { ...config.targets.web, swift: "swift" } } }

		await github.push({
			"hl.config.json": JSON.stringify(swift),
			"i18n/en/app.json": withGreet("{name} has {count, plural, other {# files}}"),
			"i18n/de/app.json": withGreet("{name} hat {count, plural, other {# Dateien}}"),
		})

		const response = await post("/api/set", {
			messages: { "app.greet": { en: "{count, plural, other {# files}} of {name}" } },
		})

		const issue =
			"changes the accessor from { count: number; name: string }, Swift (name: String, count: Int) to { count: number; name: string }, Swift (count: Int, name: String)"

		expect(response).toEqual(problem("i18n/en/app.json", "greet", issue))
		expect(github.writers).toEqual([])
	})

	it("refuses an oversized write, and a problem the build would find, before it spends on translation", async () => {
		const many = Object.fromEntries(Array.from({ length: 51 }, (_, index) => [`app.k${index}`, { en: "x" }]))
		const long = { file: "", key: "app.title", issue: "the en message has 2001 characters, more than 2000" }

		expect((await post("/api/set", { messages: many })).status).toBe(422)
		expect(await post("/api/set", { messages: { "app.title": { en: "x".repeat(2001) } } })).toEqual({
			status: 422,
			body: { problems: [long] },
		})

		await github.push({ "i18n/en/app.json": JSON.stringify({ ...en, extra: "Extra" }) })

		expect(await setTitle()).toEqual(problem("i18n/de/app.json", "extra", "missing"))
		expect(claude.calls).toBe(0)
		expect(github.writers).toEqual([])
	})

	it("answers 429 to the 31st write of a user in an hour", async () => {
		const first = await Promise.all(Array.from({ length: 30 }, keepTitle))

		expect(first.map(({ status }) => status)).toEqual(Array(30).fill(200))
		expect(await keepTitle()).toMatchObject({ status: 429 })
	})
	it("answers 429 before it spends on translation when all users together used the day's translations", async () => {
		const writer = env.REPO_WRITER.getByName("anyknown-com/loop")
		const usage = { day: new Date().toISOString().slice(0, 10), translations: SERVER_TRANSLATIONS_PER_DAY }

		await runInDurableObject(writer, (_, state) => state.storage.kv.put(SERVER_USAGE_KEY, usage))

		expect(await setTitle()).toMatchObject({
			status: 429,
			body: { error: expect.stringContaining("all users") },
		})
		expect(claude.calls).toBe(0)
		expect(github.writers).toEqual([])
	})
})

const entry = async (name: string) => (await call(`/api/entries/app.${name}`, { headers: { cookie } })).json()

describe("writes without an Anthropic key", () => {
	const key = env.ANTHROPIC_API_KEY

	beforeEach(() => {
		env.ANTHROPIC_API_KEY = undefined
	})

	afterEach(() => {
		env.ANTHROPIC_API_KEY = key
	})

	it("commits the human text, leaves the other locales stale, refuses a bulk run and says translation is off", async () => {
		const messages = { "app.title": { en: "Mailbox" }, "app.fresh": { en: "New" } }
		const response = await post("/api/set", { messages })
		const bulk = await post("/api/jobs/preview", { locales: ["de"] })
		const studio = await call("/studio", { headers: { cookie } })

		expect(response).toMatchObject({ status: 200, body: { commit: github.commit, translated: {} } })
		expect(claude.calls).toBe(0)
		expect(read("i18n/en/app.json")).toMatchObject({ title: "Mailbox", fresh: "New" })
		expect(read("i18n/de/app.json")).toMatchObject({ title: "Posteingang", fresh: "New" })
		expect(github.files.get("hl.lock.json")).toBe(writeFiles["hl.lock.json"])
		expect(await entry("title")).toMatchObject({ entry: { stale: ["de"], missing: [] } })
		expect(await entry("fresh")).toMatchObject({ entry: { stale: ["de"], missing: [] } })
		expect(bulk).toMatchObject({
			status: 422,
			body: { error: expect.stringContaining("Translation is off") },
		})
		expect(studio.status).toBe(200)
		expect(await studio.text()).toContain('data-translates="false"')
	})
})
