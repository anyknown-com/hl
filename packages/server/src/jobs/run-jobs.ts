import { stepFailed } from "./step-failed"
import { stepJob } from "./step-job"
import type { Jobs } from "./types"

const runDue = async (jobs: Jobs, id: string): Promise<void> => {
	if ((jobs.store.run(id)?.nextAt ?? Infinity) > Date.now()) return

	await stepJob(jobs, id).catch((error: unknown) => stepFailed(jobs, id, error))

	return runDue(jobs, id)
}

export async function runJobs(jobs: Jobs): Promise<void> {
	await Promise.all(jobs.store.runs().map(([id]) => runDue(jobs, id)))
}
