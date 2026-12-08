import type { Author } from "../write/types"
import { UserQuota } from "../write/user-quota"
import { createJob } from "./create-job"
import { messageCount } from "./message-count"
import { planJob } from "./plan-job"
import { runningBulk } from "./running-bulk"
import { submitJob } from "./submit-job"
import type { JobRequest, Jobs, StartResult } from "./types"

const NOTHING = "Nothing is missing or stale in the chosen languages and namespaces."

export async function startJob(jobs: Jobs, author: Author, request: JobRequest): Promise<StartResult> {
	const quota = new UserQuota(jobs.kv, author.id)
	const busy = runningBulk(jobs.store) ?? quota.startPlan()

	if (busy !== undefined) return busy

	const planned = await planJob(jobs.env, request)

	if (planned.status === "invalid") return planned

	const messages = messageCount(planned.batches)
	const refused = messages === 0 ? ({ status: "invalid", error: NOTHING } as const) : quota.reserve(messages)

	if (refused !== undefined) return refused

	quota.spend(messages)

	const job = createJob(jobs, author, planned, messages)

	return job.kind === "batch" ? submitJob(jobs, job, planned.batches, quota) : { status: "started", job }
}
