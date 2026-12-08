import { filterChanges } from "./filter-changes"
import { publishedIn } from "./published-in"
import type { HistoryEntry, HistoryFilter, Recorded, Versions } from "./types"

export function historyEntry(
	{ builtAt, changes, ...commit }: Recorded,
	versions: Versions,
	filter: HistoryFilter,
): HistoryEntry {
	const published = builtAt === undefined ? undefined : publishedIn(versions, builtAt)

	return { ...commit, published, changes: filterChanges(changes, filter) }
}
