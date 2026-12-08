import type { Entry } from "@anyknown/hl/core"
import type { Snapshot } from "../types"

export function findEntry(snapshot: Snapshot, key: string): Entry | undefined {
	return snapshot.entries.find((entry) => entry.key === key)
}
