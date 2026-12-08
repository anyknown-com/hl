import { messageProblem } from "../check/message-problem"
import type { Batch, BatchResult, ModelClient } from "./types"

export async function translateBatch(ask: ModelClient, batch: Batch): Promise<BatchResult> {
	const output = await ask(batch)
	const returned = new Map(output?.messages.map(({ key, message }) => [key, message] as const))
	const result: BatchResult = { translated: new Map(), failed: new Map() }

	for (const { key, versions } of batch.messages) {
		const message = returned.get(key)

		if (message === undefined) {
			result.failed.set(key, "not returned")
			continue
		}

		const problem = messageProblem(message, versions[batch.sourceLocale])

		if (problem === undefined) result.translated.set(key, message)
		else result.failed.set(key, `${problem} in ${JSON.stringify(message)}`)
	}

	return result
}
