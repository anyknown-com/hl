import type { Batch } from "@anyknown/hl/core"
import type { UserQuota } from "../write/user-quota"
import { endJob } from "./end-job"
import { errorMessage } from "./error-message"
import { submitBatch } from "./submit-batch"
import type { Job, Jobs, StartResult } from "./types"

export async function submitJob(
	{ env, store }: Jobs,
	job: Job,
	batches: Batch[],
	quota: UserQuota,
): Promise<StartResult> {
	const run = store.run(job.id)!

	const batchId = await submitBatch(env, batches, run.pending).catch((error: unknown) => {
		const entry = { type: "error", error: errorMessage(error) } as const

		quota.refund(job.messages)
		endJob(store, job.id, { status: "failed", error: entry.error }, entry)
		throw error
	})

	store.saveRun(job.id, { ...run, batchId })
	store.log(job.id, { type: "submitted", batchId, requests: batches.length })

	return { status: "started", job: store.update(job.id, () => ({ batchId })) }
}
