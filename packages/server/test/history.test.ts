import { reset } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { HistoryEntry, HistoryPage } from "../src/history"
import { catalogFiles } from "./catalog-files"
import { countedEnv } from "./counted-env"
import type { FakeGitHub } from "./fake-github"
import { installFakeGitHub } from "./install-fake-github"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import { call, ORIGIN } from "./worker"

const FREE_PLAN_ROOM = 40

let fake: FakeGitHub
let cookie: string
let bindings: ReturnType<typeof countedEnv>
let costs: number[]

beforeEach(async () => {
	fake = installFakeGitHub()
	fake.members.add("ana").add("bo")
	await fake.push(catalogFiles, {
		author: { name: "ana" },
		message: "Start the catalog",
		date: "2026-12-01T00:00:00Z",
	})
	cookie = sessionCookie(await logIn(fake.person("ana", { push: false, pull: true })))
	bindings = countedEnv()
	costs = []
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const send = async (path: string) => {
	const before = fake.calls + bindings.count()
	const response = await call(path, { headers: { cookie } }, bindings.env)

	const cost = fake.calls + bindings.count() - before

	if (cost > FREE_PLAN_ROOM) throw new Error(`${path} made ${cost} subrequests`)

	costs.push(cost)

	return response
}

const read = async <T = HistoryPage>(path: string) => (await send(path)).json<T>()

const follow = async (path: string) => {
	const answers = [await read(path)]

	const more = (cursor: string) => {
		const url = new URL(path, ORIGIN)

		url.searchParams.set("cursor", cursor)

		return `${url.pathname}${url.search}`
	}

	// oxlint-disable-next-line no-await-in-loop
	while (answers.at(-1)!.remaining > 0) answers.push(await read(more(answers.at(-1)!.cursor!)))

	return { answers, entries: answers.flatMap(({ entries }) => entries), last: answers.at(-1)! }
}

const after = ({ changes }: HistoryEntry) => changes[0].messages.en.after

const build = (builtAt: string) => ({ "dist/build.json": JSON.stringify({ builtAt, locales: {} }) })

describe("change history", () => {
	it("lists the catalog commits newest first, each with its message-level diff", async () => {
		await fake.push(
			{
				"i18n/en/app.json": JSON.stringify({ hello: "Hello there", new: "New" }),
				"i18n/_meta/app.json": JSON.stringify({ descriptions: { hello: "Greets the person" } }),
			},
			{ author: { name: "bo" }, message: "Edit the greeting\n\nAnd more.", date: "2026-12-02T10:00:00Z" },
		)

		const edited = fake.commit

		await fake.push({ "README.md": "outside the catalog" })

		const { entries, cursor } = await read("/api/history")

		expect(cursor).toBeNull()
		expect(entries).toEqual([
			{
				sha: edited,
				url: `https://github.com/anyknown-com/loop/commit/${edited}`,
				date: "2026-12-02T10:00:00Z",
				message: "Edit the greeting\n\nAnd more.",
				author: { name: "bo", login: "bo" },
				changes: [
					{ key: "app.bye", messages: { en: { kind: "removed", before: "Bye" } } },
					{
						key: "app.hello",
						description: { kind: "changed", before: "Greets the user", after: "Greets the person" },
						messages: { en: { kind: "changed", before: "Hello", after: "Hello there" } },
					},
					{ key: "app.new", messages: { en: { kind: "added", after: "New" } } },
				],
			},
			expect.objectContaining({ message: "Start the catalog", author: { name: "ana", login: "ana" } }),
		])
		expect(entries[1]).toMatchObject({
			changes: [
				{ key: "app.bye", messages: { en: { kind: "added", after: "Bye" } } },
				{
					key: "app.hello",
					description: { kind: "added", after: "Greets the user" },
					messages: { en: { kind: "added", after: "Hello" }, de: { kind: "added", after: "Hallo" } },
				},
			],
		})

		const german = await read("/api/history?key=app.hello&locale=de")

		expect(german.entries).toMatchObject([
			{ message: "Start the catalog", changes: [{ key: "app.hello", messages: { de: { after: "Hallo" } } }] },
		])
		expect((await read("/api/history?author=bo")).entries).toMatchObject([{ sha: edited }])
		expect((await read("/api/history?author=nobody")).entries).toEqual([])
	})

	it("pages through the commits with the cursor", async () => {
		for (let index = 1; index <= 25; index++) {
			// oxlint-disable-next-line no-await-in-loop
			await fake.push({ "i18n/en/app.json": JSON.stringify({ hello: `Hello ${index}`, bye: "Bye" }) })
		}

		const first = await follow("/api/history")
		const second = await follow(`/api/history?cursor=${encodeURIComponent(first.last.cursor!)}`)

		expect(first.entries).toHaveLength(20)
		expect(first.entries.map(after).slice(0, 2)).toEqual(["Hello 25", "Hello 24"])
		expect(second.entries.map(after)).toEqual(["Hello 5", "Hello 4", "Hello 3", "Hello 2", "Hello 1", "Bye"])
		expect(second.last.cursor).toBeNull()
		expect((await call("/api/history?cursor=nonsense", { headers: { cookie } })).status).toBe(400)
	})

	it("answers a cold page that needs more than one request can make in two parts, none lost or repeated", async () => {
		for (let index = 1; index <= 7; index++) {
			// oxlint-disable-next-line no-await-in-loop
			await fake.push({ "i18n/de/app.json": JSON.stringify({ hello: `Hallo ${index}` }) })
		}

		const { answers, entries } = await follow("/api/history")

		expect(answers.map(({ remaining }) => remaining > 0)).toEqual([true, false])
		expect(entries.map(({ sha }) => sha)).toEqual(fake.git.firstParents(fake.commit))
		expect(answers[1].cursor).toBeNull()
		expect(costs.every((cost) => cost <= FREE_PLAN_ROOM)).toBe(true)
	})

	it("reads a page and a commit again from the private bucket, with no GitHub call", async () => {
		const page = await read("/api/history")
		const sha = page.entries[0].sha
		const listed = Object.keys((await env.STUDIO_BUCKET.list({ prefix: "history/" })).objects)

		fake.calls = 0

		expect(await read("/api/history")).toEqual(page)
		expect(await read<HistoryEntry>(`/api/history/${sha}`)).toEqual(page.entries[0])
		expect(fake.calls).toBe(0)
		expect(listed.length).toBeGreaterThan(0)

		await env.STUDIO_BUCKET.delete(
			(await env.STUDIO_BUCKET.list({ prefix: "history/" })).objects.map((o) => o.key),
		)
		await read(`/api/history/${sha}`)
		fake.calls = 0

		expect(await read<HistoryEntry>(`/api/history/${sha}`)).toEqual(page.entries[0])
		expect(fake.calls).toBe(0)
		expect((await call(`/api/history/${"0".repeat(40)}`, { headers: { cookie } })).status).toBe(404)
	})

	it("marks the commit whose build was published, and the earlier ones a later publish carries", async () => {
		await fake.push({
			"i18n/de/app.json": JSON.stringify({ hello: "Hallo", bye: "Tschüss" }),
			...build("2026-12-02T00:00:00Z"),
		})
		await fake.push({
			"i18n/de/app.json": JSON.stringify({ hello: "Hallo!", bye: "Tschüss" }),
			...build("2026-12-03T00:00:00Z"),
		})
		await fake.push({
			"i18n/de/app.json": JSON.stringify({ hello: "Hi", bye: "Tschüss" }),
			...build("2026-12-04T00:00:00Z"),
		})

		const versions = [
			{ version: 1, published: "2026-12-05T00:00:00.000Z", builtAt: "2026-12-03T00:00:00.000Z", locales: {} },
		]

		await env.PUBLIC_BUCKET.put("app/web/versions.json", JSON.stringify(versions))

		const { entries } = await read("/api/history")

		expect(entries.map(({ published }) => published)).toEqual([
			null,
			{ version: 1, exact: true },
			{ version: 1, exact: false },
			undefined,
		])
	})
})
