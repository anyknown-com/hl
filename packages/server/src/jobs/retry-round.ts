import { retryBatch } from "@anyknown/hl/core"
import { UserQuota } from "../write/user-quota"
import { batchThreshold } from "./batch-threshold"
import { FIRST_POLL_MS, NO_COUNTS } from "./constants"
import { messageCount } from "./message-count"
import { slotResult } from "./slot-result"
import { submitBatch } from "./submit-batch"
import type { Jobs, Run } from "./types"

export async function retryRound(
	{ env, kv, store }: Jobs,
	id: string,
	run: Run,
	failing: number[],
): Promise<void> {
	const slots = store.slots(id)
	const batches = failing.map((index) => retryBatch(slotResult(slots[index])))
	const messages = messageCount(batches)
	const kind = failing.length > batchThreshold(env) ? "batch" : "direct"
	const quota = new UserQuota(kv, run.author.id)
	const limited = quota.reserve(messages)

	if (limited !== undefined) {
		store.log(id, { type: "error", error: limited.error })
		store.saveRun(id, { ...run, phase: "commit", nextAt: Date.now() })

		return
	}

	quota.spend(messages)

	const refund = (error: unknown) => {
		quota.refund(messages)
		throw error
	}

	const batchId = kind === "batch" ? await submitBatch(env, batches, failing).catch(refund) : undefined
	const now = Date.now()

	store.update(id, (job) => ({
		requests: job.requests + failing.length,
		counts: { ...NO_COUNTS, processing: failing.length },
	}))
	store.log(id, { type: "retry", kind, requests: failing.length, messages, batchId })
	store.saveRun(id, {
		...run,
		phase: batchId === undefined ? "ask" : "poll",
		round: 2,
		pending: failing,
		batchId,
		batchStatus: undefined,
		delay: FIRST_POLL_MS,
		nextAt: batchId === undefined ? now : now + FIRST_POLL_MS,
	})
}
