import type { BatchResult } from "@anyknown/hl/core"
import type { Slot } from "./types"

export function slotResult({ batch, translated, failed }: Slot): BatchResult {
	return { batch, translated: new Map(translated), failed: new Map(failed) }
}
