import { createScheduledController, reset, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import worker from "../src"
import type { HistoryEntry, HistoryPage } from "../src/history"
import { catalogFiles } from "./catalog-files"
import { countedEnv } from "./counted-env"
import type { FakeGitHub } from "./fake-github"
import { installFakeGitHub } from "./install-fake-github"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import { signedPush } from "./signed-push"
import { call } from "./worker"

const FREE_PLAN_ROOM = 40

const RECORDS = "history/v2/anyknown-com/loop/i18n/commits/"

let fake: FakeGitHub
let cookie: string
let bindings: ReturnType<typeof countedEnv>

const warmer = () => env.HISTORY_WARMER.getByName("anyknown-com/loop")

beforeEach(async () => {
	fake = installFakeGitHub()
	fake.members.add("ana")
	await fake.push(catalogFiles)
	cookie = sessionCookie(await logIn(fake.person("ana", { push: false, pull: true })))
	bindings = countedEnv()
	await runInDurableObject(warmer(), (instance) => Reflect.set(instance, "env", bindings.env))
})

afterEach(async () => {
	vi.restoreAllMocks()
	await reset()
})

const spent = () => fake.calls + bindings.count()

const drain = async (costs: number[] = []): Promise<number[]> => {
	const before = spent()

	if (!(await runDurableObjectAlarm(warmer()))) return costs

	return drain([...costs, spent() - before])
}

const scheduled = () => worker.scheduled(createScheduledController(), env)

const edits = async (count: number, index = 1): Promise<void> => {
	if (index > count) return

	await fake.push({ "i18n/en/app.json": JSON.stringify({ hello: `Hello ${index}`, bye: "Bye" }) })
	await edits(count, index + 1)
}

const cached = async () =>
	(await env.STUDIO_BUCKET.list({ prefix: RECORDS })).objects.map(({ key }) =>
		key.slice(RECORDS.length, -".json".length),
	)

const read = async (path: string) => (await call(path, { headers: { cookie } })).json<HistoryPage>()

const follow = async (path: string, entries: HistoryEntry[] = []): Promise<HistoryEntry[]> => {
	const page = await read(path)
	const all = [...entries, ...page.entries]

	return page.remaining > 0 ? follow(`/api/history?cursor=${encodeURIComponent(page.cursor!)}`, all) : all
}

const until = async (met: () => boolean): Promise<void> => {
	if (met()) return

	await new Promise((resolve) => setTimeout(resolve, 1))

	return until(met)
}

const meetAtFirstTrees = () => {
	const bodies: string[] = []

	vi.mocked(globalThis.fetch).mockImplementation(async (input, init) => {
		const request = new Request(input, init)
		const body = await request.clone().text()

		if (body.includes("query Trees") && bodies.length < 2) {
			bodies.push(body)
			await until(() => bodies.length === 2)
		}

		return fake.fetch(request)
	})

	return bodies
}

const hello = ({ changes }: HistoryEntry) => changes.find(({ key }) => key === "app.hello")?.messages.en.after

const greetings = (count: number) => [...Array(count).keys()].map((index) => `Hello ${count - index}`)

describe("history warmer", () => {
	it("warms the commits of a push in runs within the free plan, then the first page comes from the cache", async () => {
		await scheduled()
		await drain()
		await edits(25)
		await signedPush()

		const costs = await drain()
		const chain = fake.git.firstParents(fake.commit)

		expect(costs.length).toBeGreaterThan(1)
		expect(Math.max(...costs)).toBeLessThanOrEqual(FREE_PLAN_ROOM)
		expect((await cached()).toSorted()).toEqual(chain.toSorted())

		fake.calls = 0

		const page = await read("/api/history")

		expect(page.remaining).toBe(0)
		expect(page.entries.map(({ sha }) => sha)).toEqual(chain.slice(0, 20))
		expect(page.entries.map(hello)).toEqual(greetings(25).slice(0, 20))
		expect(fake.calls).toBe(0)
	})

	it("backfills the newest 5 pages after a deploy, then stops", async () => {
		await edits(105)
		await scheduled()

		const costs = await drain()
		const chain = fake.git.firstParents(fake.commit)

		expect(Math.max(...costs)).toBeLessThanOrEqual(FREE_PLAN_ROOM)
		expect((await cached()).toSorted()).toEqual(chain.slice(0, 100).toSorted())

		await scheduled()

		expect(await runDurableObjectAlarm(warmer())).toBe(false)
	})

	it("gives a read that computes the same commit as the warmer at once correct entries, each once", async () => {
		await edits(12)
		await signedPush()

		const bodies = meetAtFirstTrees()
		const [, raced] = await Promise.all([drain(), follow("/api/history")])
		const head = await call(`/api/history/${fake.commit}`, { headers: { cookie } })

		expect(bodies).toEqual([bodies[0], bodies[0]])
		expect(raced.map(({ sha }) => sha)).toEqual(fake.git.firstParents(fake.commit))
		expect(raced.map(hello)).toEqual([...greetings(12), "Hello"])
		expect(await head.json()).toEqual(raced[0])
		expect((await read("/api/history")).entries).toEqual(raced)
	})
})
