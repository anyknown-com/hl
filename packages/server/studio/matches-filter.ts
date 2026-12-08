import { entryMatches } from "../src/catalog/entry-matches"
import { namespaceOf } from "./namespace-of"
import type { Entry, Filter } from "./types"

export function matchesFilter(entry: Entry, filter: Filter): boolean {
	return (
		(filter.namespace === undefined || namespaceOf(entry.key) === filter.namespace) &&
		entryMatches(entry, filter)
	)
}
