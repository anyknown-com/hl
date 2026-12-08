import type { Batch } from "@anyknown/hl/core"
import { retryBatch } from "@anyknown/hl/core"
import { slotResult } from "./slot-result"
import type { Run, Slot } from "./types"

export function askedBatches({ round, pending }: Run, slots: Slot[]): Batch[] {
	return pending.map((index) => (round === 1 ? slots[index].batch : retryBatch(slotResult(slots[index]))))
}
