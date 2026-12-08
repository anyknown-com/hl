import type { Entry } from "@anyknown/hl/core"
import type { Snapshot } from "../types"
import type { Filter } from "./types"
import { entryMatches } from "./entry-matches"

export function searchEntries(snapshot: Snapshot, { locale, ...filter }: Filter): Entry[] {
	const match = { ...filter, locales: locale === undefined ? undefined : [locale] }

	return snapshot.entries.filter((entry) => entryMatches(entry, match))
}
