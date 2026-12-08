import { refused } from "./refused"
import { requestJson } from "./request-json"
import { previewSchema } from "./schemas"
import type { PreviewAnswer, RunRequest } from "./types"

export async function previewRun(request: RunRequest): Promise<PreviewAnswer> {
	const { status, body } = await requestJson("/api/jobs/preview", request)

	return status === 200 ? { kind: "preview", ...previewSchema.parse(body) } : refused(status, body)
}
