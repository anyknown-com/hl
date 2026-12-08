import { requestJson } from "./request-json"
import { jobsSchema } from "./schemas"
import type { Job, Loaded } from "./types"

export async function loadJobs(): Promise<Loaded<Job[]>> {
	const { status, body } = await requestJson("/api/jobs")

	return status === 200 ? { kind: "loaded", value: jobsSchema.parse(body).jobs } : { kind: "failed", status }
}
