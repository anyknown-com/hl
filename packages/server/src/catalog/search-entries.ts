import type { Entry } from "@anyknown/hl/core"
import type { Snapshot } from "../types"
import type { Filter } from "./types"
import { entryMatches } from "./entry-matches"

export function searchEntries(snapshot: Snapshot, filter: Filter): Entry[] {
	return snapshot.entries.filter((entry) => entryMatches(entry, filter))
}
