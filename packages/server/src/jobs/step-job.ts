import { askRound } from "./ask-round"
import { askedBatches } from "./asked-batches"
import { commitJob } from "./commit-job"
import { finishRound } from "./finish-round"
import { pollBatch } from "./poll-batch"
import type { Jobs } from "./types"

export async function stepJob(jobs: Jobs, id: string): Promise<void> {
	const run = jobs.store.run(id)!

	if (run.phase === "commit") return commitJob(jobs, id, run)

	const asked = askedBatches(run, jobs.store.slots(id))

	if (run.phase === "ask") {
		const round = await askRound(jobs.env, asked)

		return jobs.store.run(id) === undefined ? undefined : finishRound(jobs, id, run, asked, round)
	}

	const answers = await pollBatch(jobs, id, run)

	if (answers !== undefined && jobs.store.run(id) !== undefined)
		await finishRound(jobs, id, run, asked, { answers, errors: [] })
}
