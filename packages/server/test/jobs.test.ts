import { reset, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Job, JobEvent } from "../src/jobs"
import { MAX_POLL_MS } from "../src/jobs/constants"
import type { Preview } from "../src/jobs/types"
import { TRANSLATIONS_PER_DAY } from "../src/write/constants"
import type { FakeClaude } from "./fake-claude"
import type { FakeGitHub } from "./fake-github"
import { installFakes } from "./install-fakes"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import { call, ORIGIN } from "./worker"
import { writeFiles } from "./write-files"

type Answer = { job: Job; preview: Preview; error: string }

type Found = { job: Job; events: JobEvent[] }

let github: FakeGitHub
let claude: FakeClaude
let cookie: string

const writer = () => env.REPO_WRITER.getByName("anyknown-com/loop")

const spread = Object.fromEntries(
	Array.from({ length: 21 }, (_, index) => [`i18n/en/n${index}.json`, JSON.stringify({ hi: `Hi ${index}` })]),
)

beforeEach(async () => {
	vi.useFakeTimers({ toFake: ["Date"] })
	;({ github, claude } = installFakes())
	github.members.add("ana")
	await github.push(writeFiles)
	cookie = sessionCookie(await logIn(github.person("ana", { push: true, pull: true })))
})

afterEach(async () => {
	vi.useRealTimers()
	vi.restoreAllMocks()
	await reset()
})

const HEADERS = { origin: ORIGIN, "content-type": "application/json" }

const send = (path: string, body: object, accept = "application/json") =>
	call(path, { method: "POST", headers: { ...HEADERS, cookie, accept }, body: JSON.stringify(body) })

const post = async (path: string, body: object) => {
	const response = await send(path, body)

	return { status: response.status, body: await response.json<Answer>() }
}

const get = async <T = Found>(path: string) => (await call(path, { headers: { cookie } })).json<T>()

const listed = async () => (await get<{ jobs: Job[] }>("/api/jobs")).jobs

const steps = async (response: Response) => {
	const text = new TextDecoder().decode(await response.arrayBuffer())

	return text
		.trim()
		.split("\n")
		.map((line) => JSON.parse(line))
}

const alarm = async (ms = 0) => {
	vi.setSystemTime(Date.now() + ms)
	await runDurableObjectAlarm(writer())
}

const finished = async (id: string) => {
	await runDurableObjectAlarm(writer())
	await vi.waitFor(async () => expect((await get(`/api/jobs/${id}`)).job.status).not.toBe("running"))
}

const read = (path: string) => JSON.parse(github.files.get(path)!)

const types = (events: { type: string }[]) => events.map(({ type }) => type)

describe("jobs", () => {
	it("records a save as a direct job with its usage and cost, and streams the steps of the save", async () => {
		const body = { messages: { "app.title": { en: "Mailbox" } } }
		const lines = await steps(await send("/api/set", body, "application/x-ndjson"))
		const id = lines[1].job

		expect(lines.map(({ step }) => step)).toEqual([
			"checking",
			"translating",
			"building",
			"committing",
			"done",
		])
		expect(lines[1]).toEqual({ step: "translating", locales: 1, messages: 1, job: expect.any(String) })
		expect(lines[4]).toMatchObject({ status: 200, body: { commit: github.commit, job: { id, cost: 0.003 } } })

		const { job, events } = await get(`/api/jobs/${id}`)

		expect(job).toMatchObject({
			kind: "direct",
			origin: "save",
			by: "ana",
			status: "done",
			requests: 1,
			translated: 1,
			usage: { input: 1000, cacheWrite: 0, cacheRead: 0, output: 100 },
			cost: 0.003,
			commit: github.commit,
		})
		expect(types(events)).toEqual(["started", "status", "committed"])
		expect(await listed()).toEqual([job])
	})

	it("previews a small bulk run, then runs it directly from the alarm and commits once as the user", async () => {
		const before = github.commit
		const request = { locales: ["de"], namespaces: ["app"] }
		const preview = await post("/api/jobs/preview", request)

		expect(preview).toEqual({
			status: 200,
			body: {
				preview: {
					...request,
					messages: 4,
					requests: 1,
					kind: "direct",
					estimate: expect.any(Number),
					left: TRANSLATIONS_PER_DAY,
				},
			},
		})
		expect(preview.body.preview.estimate).toBeGreaterThan(0)
		expect(claude.calls).toBe(0)

		const started = await post("/api/jobs", request)

		expect(started).toMatchObject({
			status: 202,
			body: { job: { kind: "direct", status: "running", messages: 4 } },
		})

		await finished(started.body.job.id)

		const { job, events } = await get(`/api/jobs/${started.body.job.id}`)

		expect(job).toMatchObject({ status: "done", translated: 4, cost: 0.003, commit: github.commit })
		expect(types(events)).toEqual(["started", "status", "committed"])
		expect(github.git.commitOf(github.commit)).toMatchObject({
			parents: [before],
			author: { name: "ana", email: "1+ana@users.noreply.github.com" },
			message: "hl: translate 4 messages into de",
		})
		expect(read("i18n/de/app.json")).toMatchObject({ greet: "de: Hello {name}", title: "de: Inbox" })
	})

	it("sends a large run as one batch, collects results out of order, retries a failed request and an empty answer, and commits once", async () => {
		await github.push(spread)
		claude.empty.add("greet")

		const before = github.commit
		const preview = await post("/api/jobs/preview", {})

		expect(preview.body).toMatchObject({ preview: { messages: 25, requests: 22, kind: "batch" } })

		const started = await post("/api/jobs", {})
		const { id, batchId } = started.body.job

		expect(started.status).toBe(202)
		expect(claude.batches[0]).toMatchObject({ id: batchId, requests: expect.any(Array) })
		expect(claude.batches[0].requests).toHaveLength(22)

		await alarm(MAX_POLL_MS)
		expect((await get(`/api/jobs/${id}`)).job).toMatchObject({
			status: "running",
			counts: { processing: 22 },
		})

		claude.end(batchId!, ["3"])
		await alarm(MAX_POLL_MS)

		const { job, events } = await get(`/api/jobs/${id}`)
		const rejected = events.filter(({ type }) => type === "rejected")

		expect(job).toMatchObject({ status: "done", kind: "batch", requests: 24, translated: 25, rejected: 0 })
		expect(job.cost).toBeCloseTo(21 * 0.0015 + 2 * 0.003)
		expect(types(events)).toEqual([
			"started",
			"submitted",
			"status",
			"status",
			"rejected",
			"rejected",
			"retry",
			"status",
			"committed",
		])
		expect(rejected).toEqual([
			expect.objectContaining({
				round: 1,
				locale: "de",
				key: "app.greet",
				reason: expect.stringContaining("empty"),
			}),
			expect.objectContaining({ round: 1, locale: "de", reason: "not returned" }),
		])
		expect(events.find(({ type }) => type === "retry")).toMatchObject({ kind: "direct", requests: 2 })
		expect(github.git.commitOf(github.commit)!.parents).toEqual([before])
		expect(read("i18n/de/app.json").greet).toBe("de: Hello {name}")
		expect(read("i18n/de/n3.json")).toEqual({ hi: "de: Hi 3" })
	})

	it("cancels a running batch, and commits nothing", async () => {
		await github.push(spread)

		const before = github.commit
		const { id, batchId } = (await post("/api/jobs", {})).body.job
		const canceled = await post(`/api/jobs/${id}/cancel`, {})

		expect(canceled).toMatchObject({ status: 200, body: { job: { status: "canceled" } } })
		expect(claude.canceled).toEqual([batchId])

		await alarm(MAX_POLL_MS)

		expect(github.commit).toBe(before)
		expect(types((await get(`/api/jobs/${id}`)).events)).toEqual(["started", "submitted", "canceled"])
		expect((await post(`/api/jobs/${id}/cancel`, {})).status).toBe(422)
	})

	it("refuses a run over the daily limit at preview and at start", async () => {
		const usage = {
			day: new Date().toISOString().slice(0, 10),
			translations: TRANSLATIONS_PER_DAY - 2,
			writes: [],
		}

		const limited = { status: 429, body: { error: expect.stringContaining("Only 2 of your") } }

		await runInDurableObject(writer(), (_, state) =>
			state.storage.kv.put("usage:1+ana@users.noreply.github.com", usage),
		)

		expect(await post("/api/jobs/preview", {})).toEqual(limited)
		expect(await post("/api/jobs", {})).toEqual(limited)
		expect(await listed()).toEqual([])
		expect(claude.calls).toBe(0)
	})
})
