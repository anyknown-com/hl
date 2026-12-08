import type { Batch } from "@anyknown/hl/core"

export function messageCount(batches: Batch[]): number {
	return batches.reduce((sum, { messages }) => sum + messages.length, 0)
}
