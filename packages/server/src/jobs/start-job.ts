import { NO_USAGE } from "@anyknown/hl/core"
import type { Author } from "../write/types"
import { UserQuota } from "../write/user-quota"
import { batchThreshold } from "./batch-threshold"
import { FIRST_POLL_MS, NO_COUNTS } from "./constants"
import { estimateCost } from "./estimate-cost"
import { jobId } from "./job-id"
import { messageCount } from "./message-count"
import { planJob } from "./plan-job"
import { runningBulk } from "./running-bulk"
import { submitBatch } from "./submit-batch"
import type { Job, JobEntry, JobRequest, Jobs, StartResult } from "./types"

const NOTHING = "Nothing is missing or stale in the chosen languages and namespaces."

export async function startJob(jobs: Jobs, author: Author, request: JobRequest): Promise<StartResult> {
	const busy = runningBulk(jobs.store)

	if (busy !== undefined) return busy

	const planned = await planJob(jobs.env, request)

	if (planned.status === "invalid") return planned

	const { batches, locales, namespaces } = planned
	const messages = messageCount(batches)
	const quota = new UserQuota(jobs.kv, author.email)
	const refused = messages === 0 ? ({ status: "invalid", error: NOTHING } as const) : quota.reserve(messages)

	if (refused !== undefined) return refused

	const kind = batches.length > batchThreshold(jobs.env) ? "batch" : "direct"
	const slots = batches.map((_, index) => index)
	const batchId = kind === "batch" ? await submitBatch(jobs.env, batches, slots) : undefined
	const id = jobId()
	const now = Date.now()

	const job: Job = {
		id,
		kind,
		origin: "bulk",
		by: author.login,
		createdAt: now,
		updatedAt: now,
		status: "running",
		locales,
		namespaces,
		messages,
		translated: 0,
		rejected: 0,
		requests: batches.length,
		counts: { ...NO_COUNTS, processing: batches.length },
		batchId,
		usage: NO_USAGE,
		cost: 0,
		estimate: estimateCost(batches, kind),
	}

	const started: JobEntry = { type: "started", messages, requests: batches.length, locales }

	const submitted: JobEntry[] =
		batchId === undefined ? [] : [{ type: "submitted", batchId, requests: batches.length }]

	batches.forEach((batch, index) => jobs.store.saveSlot(id, index, { batch, translated: [], failed: [] }))
	jobs.store.create(job, started, ...submitted)
	jobs.store.saveRun(id, {
		author,
		phase: batchId === undefined ? "ask" : "poll",
		round: 1,
		pending: slots,
		batchId,
		delay: FIRST_POLL_MS,
		nextAt: batchId === undefined ? now : now + FIRST_POLL_MS,
		errors: 0,
	})
	quota.spend(messages)

	return { status: "started", job }
}
