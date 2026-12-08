import { requestJson } from "./request-json"
import { foundSchema } from "./schemas"
import type { Found, Loaded } from "./types"

export async function loadJob(id: string): Promise<Loaded<Found>> {
	const { status, body } = await requestJson(`/api/jobs/${encodeURIComponent(id)}`)

	return status === 200 ? { kind: "loaded", value: foundSchema.parse(body) } : { kind: "failed", status }
}
