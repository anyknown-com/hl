import { JSON_HEADERS } from "./constants"
import { saveAnswer } from "./save-answer"
import type { Drafts, SaveAnswer } from "./types"

export async function saveMessages(messages: Drafts): Promise<SaveAnswer> {
	const request = { method: "POST", headers: JSON_HEADERS, body: JSON.stringify({ messages }) }
	const response = await fetch("/api/set", request).catch(() => undefined)

	return response === undefined ? { kind: "unreachable" } : saveAnswer(response)
}
