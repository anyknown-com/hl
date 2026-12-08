import { sumUsage } from "./sum-usage"
import { translateBatches } from "./translate-batches"
import type { Batch, BatchResult, ModelClient, Translated } from "./types"

const retryBatch = ({ batch, failed }: BatchResult): Batch => ({
	...batch,
	messages: batch.messages
		.filter(({ key }) => failed.has(key))
		.map((message) => ({ ...message, rejected: failed.get(message.key) })),
})

const withRetry = (first: BatchResult, second: BatchResult | undefined): BatchResult =>
	second === undefined
		? first
		: { ...first, translated: new Map([...first.translated, ...second.translated]), failed: second.failed }

export async function translateWithRetry(ask: ModelClient, batches: Batch[]): Promise<Translated> {
	const first = await translateBatches(ask, batches)
	const failing = first.results.filter(({ failed }) => failed.size > 0)
	const second = await translateBatches(ask, failing.map(retryBatch))
	const retried = new Map(failing.map((result, index) => [result, second.results[index]] as const))

	return {
		results: first.results.map((result) => withRetry(result, retried.get(result))),
		usage: sumUsage([first.usage, second.usage]),
	}
}
