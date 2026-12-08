import { STEPS_TYPE } from "../src/constants"
import { JSON_HEADERS } from "./constants"
import { readSteps } from "./read-steps"
import { saveAnswer } from "./save-answer"
import type { Drafts, SaveAnswer, SaveStep } from "./types"

export async function saveMessages(messages: Drafts, onStep: (step: SaveStep) => void): Promise<SaveAnswer> {
	const headers = { ...JSON_HEADERS, accept: STEPS_TYPE }
	const request = { method: "POST", headers, body: JSON.stringify({ messages }) }
	const response = await fetch("/api/set", request).catch(() => undefined)

	if (response === undefined) return { kind: "unreachable" }

	const steps = response.headers.get("content-type")?.startsWith(STEPS_TYPE) && response.body !== null

	if (!steps) return saveAnswer(response)

	const done = await readSteps(response.body!, onStep).catch(() => undefined)

	if (done === undefined) return { kind: "unreachable" }

	return saveAnswer(new Response(JSON.stringify(done.body), { status: done.status }))
}
