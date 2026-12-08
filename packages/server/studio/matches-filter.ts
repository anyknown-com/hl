import { entryMatches } from "../src/catalog/entry-matches"
import { namespaceOf } from "./namespace-of"
import { shownProblems } from "./shown-problems"
import type { Entry, Filter } from "./types"

export function matchesFilter({ namespace, errors, ...match }: Filter, all: string[]) {
	const shown = match.locales ?? all

	return (entry: Entry) =>
		(namespace === undefined || namespaceOf(entry.key) === namespace) &&
		entryMatches(entry, match) &&
		(errors !== true || shownProblems(entry, all, shown).length > 0)
}
