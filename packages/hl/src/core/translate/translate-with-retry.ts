import { translateBatch } from "./translate-batch"
import type { Batch, BatchResult, ModelClient } from "./types"

export async function translateWithRetry(ask: ModelClient, batch: Batch): Promise<BatchResult> {
	const first = await translateBatch(ask, batch)

	if (first.failed.size === 0) return first

	const messages = batch.messages
		.filter(({ key }) => first.failed.has(key))
		.map((message) => ({ ...message, rejected: first.failed.get(message.key) }))

	const second = await translateBatch(ask, { ...batch, messages })

	return { translated: new Map([...first.translated, ...second.translated]), failed: second.failed }
}
