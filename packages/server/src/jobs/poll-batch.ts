import type { Answer } from "@anyknown/hl/core"
import { anthropic } from "./anthropic"
import { batchAnswers } from "./batch-answers"
import { MAX_POLL_MS } from "./constants"
import type { Jobs, RequestCounts, Run } from "./types"

const same = (a: RequestCounts, b: RequestCounts) => JSON.stringify(a) === JSON.stringify(b)

export async function pollBatch({ env, store }: Jobs, id: string, run: Run): Promise<Answer[] | undefined> {
	const client = anthropic(env)
	const batch = await client.beta.messages.batches.retrieve(run.batchId!)
	const { processing, succeeded, errored, canceled, expired } = batch.request_counts
	const counts = { processing, succeeded, errored, canceled, expired }
	const status = batch.processing_status

	if (store.run(id) === undefined) return undefined

	if (status !== run.batchStatus || !same(counts, store.job(id)!.counts)) {
		store.update(id, () => ({ counts }))
		store.log(id, { type: "status", status, counts })
	}

	if (status === "ended") return batchAnswers(client, run.batchId!, run.pending)

	const delay = Math.min(run.delay * 2, MAX_POLL_MS)

	store.saveRun(id, { ...run, batchStatus: status, delay, nextAt: Date.now() + run.delay })

	return undefined
}
