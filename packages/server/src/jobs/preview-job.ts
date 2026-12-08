import { UserQuota } from "../write/user-quota"
import type { Author } from "../write/types"
import { batchThreshold } from "./batch-threshold"
import { estimateCost } from "./estimate-cost"
import { messageCount } from "./message-count"
import { planJob } from "./plan-job"
import { runningBulk } from "./running-bulk"
import type { JobRequest, Jobs, PreviewResult } from "./types"

export async function previewJob(jobs: Jobs, author: Author, request: JobRequest): Promise<PreviewResult> {
	const busy = runningBulk(jobs.store)

	if (busy !== undefined) return busy

	const planned = await planJob(jobs.env, request)

	if (planned.status === "invalid") return planned

	const { batches, locales, namespaces } = planned
	const quota = new UserQuota(jobs.kv, author.email)
	const messages = messageCount(batches)
	const limited = messages === 0 ? undefined : quota.reserve(messages)
	const kind = batches.length > batchThreshold(jobs.env) ? "batch" : "direct"

	if (limited !== undefined) return limited

	return {
		status: "preview",
		locales,
		namespaces,
		messages,
		requests: batches.length,
		kind,
		estimate: estimateCost(batches, kind),
		left: quota.left(),
	}
}
