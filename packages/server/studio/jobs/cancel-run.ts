import { refused } from "./refused"
import { requestJson } from "./request-json"
import { startedSchema } from "./schemas"
import type { StartAnswer } from "./types"

export async function cancelRun(id: string): Promise<StartAnswer> {
	const { status, body } = await requestJson(`/api/jobs/${encodeURIComponent(id)}/cancel`, {})

	return status === 200 ? { kind: "started", ...startedSchema.parse(body) } : refused(status, body)
}
