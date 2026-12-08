import type { BatchResult } from "@anyknown/hl/core"
import type { Slot } from "./types"

export function mergedSlot(slot: Slot, { translated, failed }: BatchResult): Slot {
	return { batch: slot.batch, translated: [...slot.translated, ...translated], failed: [...failed] }
}
