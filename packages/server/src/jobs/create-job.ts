import { NO_USAGE } from "@anyknown/hl/core"
import type { Author } from "../write/types"
import { batchThreshold } from "./batch-threshold"
import { FIRST_POLL_MS, NO_COUNTS } from "./constants"
import { estimateCost } from "./estimate-cost"
import { jobId } from "./job-id"
import type { Job, Jobs, Plan } from "./types"

export function createJob({ env, store }: Jobs, author: Author, plan: Plan, messages: number): Job {
	const { batches, locales, namespaces } = plan
	const kind = batches.length > batchThreshold(env) ? "batch" : "direct"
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
		usage: NO_USAGE,
		cost: 0,
		estimate: estimateCost(batches, kind),
	}

	batches.forEach((batch, index) => store.saveSlot(id, index, { batch, translated: [], failed: [] }))
	store.create(job, { type: "started", messages, requests: batches.length, locales })
	store.saveRun(id, {
		author,
		phase: kind === "batch" ? "poll" : "ask",
		round: 1,
		pending: batches.map((_, index) => index),
		delay: FIRST_POLL_MS,
		nextAt: kind === "batch" ? now + FIRST_POLL_MS : now,
		errors: 0,
	})

	return job
}
