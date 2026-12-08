import { edgeSpaceProblem } from "../check/edge-space-problem"
import { messageProblem } from "../check/message-problem"
import type { Batch, BatchResult, Translation } from "./types"

export function checkTranslation(batch: Batch, translation: Translation | null): BatchResult {
	const returned = new Map(translation?.messages.map(({ key, message }) => [key, message] as const))
	const result: BatchResult = { batch, translated: new Map(), failed: new Map() }

	for (const { key, versions } of batch.messages) {
		const message = returned.get(key)

		if (message === undefined) {
			result.failed.set(key, "not returned")
			continue
		}

		const problem =
			messageProblem(message, versions[batch.sourceLocale]) ??
			edgeSpaceProblem(message, batch.targetLocale, versions)

		if (problem === undefined) result.translated.set(key, message)
		else result.failed.set(key, `${problem} in ${JSON.stringify(message)}`)
	}

	return result
}
