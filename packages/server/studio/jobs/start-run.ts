import { refused } from "./refused"
import { requestJson } from "./request-json"
import { startedSchema } from "./schemas"
import type { RunRequest, StartAnswer } from "./types"

export async function startRun(request: RunRequest): Promise<StartAnswer> {
	const { status, body } = await requestJson("/api/jobs", request)

	return status === 202 ? { kind: "started", ...startedSchema.parse(body) } : refused(status, body)
}
