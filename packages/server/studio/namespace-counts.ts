import { namespaceOf } from "./namespace-of"
import type { Entry } from "./types"

export function namespaceCounts(entries: Entry[]): [string, number][] {
	const counts = new Map<string, number>()

	for (const { key } of entries) counts.set(namespaceOf(key), (counts.get(namespaceOf(key)) ?? 0) + 1)

	return [...counts].toSorted(([a], [b]) => a.localeCompare(b, "en"))
}
