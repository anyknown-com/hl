import { limitedSchema, problemsSchema, savedSchema } from "./schemas"
import type { SaveAnswer } from "./types"

export async function saveAnswer(response: Response): Promise<SaveAnswer> {
	if (response.status === 200) return { kind: "saved", ...savedSchema.parse(await response.json()) }
	if (response.status === 422) return { kind: "problems", ...problemsSchema.parse(await response.json()) }
	if (response.status === 409) return { kind: "conflict" }
	if (response.status === 403) return { kind: "refused" }
	if (response.status === 401) return { kind: "logged-out" }
	if (response.status === 501) return { kind: "unavailable" }

	if (response.status === 429) {
		return { kind: "limited", ...limitedSchema.parse(await response.json().catch(() => undefined)) }
	}

	return { kind: "failed", status: response.status }
}
