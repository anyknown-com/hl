import { PARALLEL_REQUESTS } from "./constants"
import { limitConcurrency } from "./limit-concurrency"
import type { Answer, Batch, ModelClient } from "./types"

export function directClient(ask: (batch: Batch) => Promise<Answer>): ModelClient {
	const limited = limitConcurrency(ask, PARALLEL_REQUESTS)

	return (batches) => Promise.all(batches.map((batch) => limited(batch)))
}
