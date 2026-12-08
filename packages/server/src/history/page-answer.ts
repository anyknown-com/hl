import { historyEntry } from "./history-entry"
import type { Cursor, HistoryPage, Page, PageInput, Recorded, Versions } from "./types"

export function pageAnswer(
	{ start, after, filter }: PageInput,
	page: Page,
	records: Recorded[],
	versions: Versions,
	cursor?: Cursor,
): HistoryPage {
	const offset = cursor?.offset ?? 0
	const reached = Math.max(offset, records.length)
	const remaining = page.commits.length - reached
	const narrowed = filter.key !== undefined || filter.locale !== undefined
	const entries = records.slice(offset).map((record) => historyEntry(record, versions, filter))
	const next = page.next === null ? null : `${start}.0.${page.next}`

	return {
		entries: narrowed ? entries.filter(({ changes }) => changes.length > 0) : entries,
		cursor: remaining > 0 ? `${start}.${reached}.${after}` : next,
		scanned: reached - offset,
		remaining,
	}
}
