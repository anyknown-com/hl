import { reset, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test"
import { env } from "cloudflare:workers"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Job, JobEvent } from "../src/jobs"
import type { Preview } from "../src/jobs/types"
import { SERVER_USAGE_KEY, TRANSLATIONS_PER_DAY } from "../src/write/constants"
import type { DailyTranslations } from "../src/write/types"
import type { FakeClaude } from "./fake-claude"
import type { FakeGitHub } from "./fake-github"
import { installFakes } from "./install-fakes"
import { logIn } from "./log-in"
import { sessionCookie } from "./session-cookie"
import { call, ORIGIN } from "./worker"
import { writeFiles } from "./write-files"

type Answer = { job: Job; preview: Preview; error: string }

type Permissions = { push: boolean; pull: boolean; admin?: boolean }

let github: FakeGitHub
let claude: FakeClaude
let cookie: string

const writer = () => env.REPO_WRITER.getByName("anyknown-com/loop")

const spread = Object.fromEntries(
	Array.from({ length: 21 }, (_, index) => [`i18n/en/n${index}.json`, JSON.stringify({ hi: `Hi ${index}` })]),
)

const SMALL = { locales: ["de"], namespaces: ["app"] }

const logInAs = async (login: string, id: number, permissions: Permissions) => {
	github.members.add(login)
	github.ids.set(login, id)

	return sessionCookie(await logIn(github.person(login, permissions)))
}

beforeEach(async () => {
	vi.useFakeTimers({ toFake: ["Date"] })
	;({ github, claude } = installFakes())
	await github.push(writeFiles)
	cookie = await logInAs("ana", 1, { push: true, pull: true })
})

afterEach(async () => {
	vi.useRealTimers()
	vi.restoreAllMocks()
	await reset()
})

const post = async (path: string, body: object = {}, as = cookie) => {
	const headers = { origin: ORIGIN, "content-type": "application/json", cookie: as }
	const response = await call(path, { method: "POST", headers, body: JSON.stringify(body) })

	return { status: response.status, body: await response.json<Answer>() }
}

const get = async <T>(path: string) => (await call(path, { headers: { cookie } })).json<T>()

const job = async (id: string) => (await get<{ job: Job; events: JobEvent[] }>(`/api/jobs/${id}`)).job

const finished = async (id: string) => {
	await runDurableObjectAlarm(writer())
	await vi.waitFor(async () => expect((await job(id)).status).not.toBe("running"))
}

const serverUsage = () =>
	runInDurableObject(writer(), (_, state) => state.storage.kv.get<DailyTranslations>(SERVER_USAGE_KEY))

describe("job guards", () => {
	it("starts one run and counts its messages once when several starts arrive together", async () => {
		await github.push(spread)

		const answers = await Promise.all(Array.from({ length: 5 }, () => post("/api/jobs")))

		expect(answers.map(({ status }) => status).toSorted()).toEqual([202, 409, 409, 409, 409])
		expect(claude.batches).toHaveLength(1)
		expect((await get<{ jobs: Job[] }>("/api/jobs")).jobs).toHaveLength(1)
		expect((await serverUsage())?.translations).toBe(25)
	})

	it("fails a run and commits nothing when its starter can no longer push", async () => {
		const before = github.commit
		const { id } = (await post("/api/jobs", SMALL)).body.job

		github.permissions.set("ana", { push: false, pull: true })
		await finished(id)

		expect(await job(id)).toMatchObject({
			status: "failed",
			error: expect.stringContaining("no longer push"),
		})
		expect(github.commit).toBe(before)
	})

	it("lets only the starter or a repo admin cancel a run", async () => {
		await github.push(spread)

		const { id, batchId } = (await post("/api/jobs")).body.job
		const bea = await logInAs("bea", 2, { push: true, pull: true })
		const cy = await logInAs("cy", 3, { push: true, pull: true, admin: true })

		expect((await post(`/api/jobs/${id}/cancel`, {}, bea)).status).toBe(403)
		expect(claude.canceled).toEqual([])
		expect(await post(`/api/jobs/${id}/cancel`, {}, cy)).toMatchObject({
			status: 200,
			body: { job: { status: "canceled" } },
		})
		expect(claude.canceled).toEqual([batchId])
	})

	it("answers 429 to the 21st preview in 10 minutes", async () => {
		const previews = await Promise.all(Array.from({ length: 20 }, () => post("/api/jobs/preview", SMALL)))

		expect(previews.every(({ status }) => status === 200)).toBe(true)

		expect(await post("/api/jobs/preview", SMALL)).toEqual({
			status: 429,
			body: {
				error: "You previewed or started 20 bulk runs in the last 10 minutes. Try again in 10 minutes.",
			},
		})

		vi.setSystemTime(Date.now() + 10 * 60_000)

		expect((await post("/api/jobs/preview", SMALL)).status).toBe(200)
	})

	it("keeps the daily count of a user who renames their GitHub account", async () => {
		const { id } = (await post("/api/jobs", SMALL)).body.job

		await finished(id)

		const renamed = await logInAs("ana-2", 1, { push: true, pull: true })

		expect((await post("/api/jobs/preview", SMALL, renamed)).body.preview.left).toBe(TRANSLATIONS_PER_DAY - 4)
	})
})
