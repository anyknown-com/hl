import type { Batch, BatchResult } from "./types"

export function retryBatch({ batch, failed }: BatchResult): Batch {
	return {
		...batch,
		messages: batch.messages
			.filter(({ key }) => failed.has(key))
			.map((message) => ({ ...message, rejected: failed.get(message.key) })),
	}
}
