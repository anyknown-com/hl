import { historyEntry } from "./history-entry"
import type { Cursor, HistoryPage, Page, PageInput, Versions } from "./types"

type Answer = Omit<HistoryPage, "cursor"> & { next: Cursor | null }

export function pageAnswer(
	{ start, after, filter }: PageInput,
	page: Page,
	versions: Versions,
	cursor?: Cursor,
): Answer {
	const offset = cursor?.offset ?? 0
	const reached = Math.max(offset, page.records.length)
	const remaining = page.commits.length - reached
	const narrowed = filter.key !== undefined || filter.locale !== undefined
	const entries = page.records.slice(offset).map((record) => historyEntry(record, versions, filter))
	const older = page.next === null ? null : { start, offset: 0, after: page.next }

	return {
		entries: narrowed ? entries.filter(({ changes }) => changes.length > 0) : entries,
		next: remaining > 0 ? { start, offset: reached, after } : older,
		scanned: reached - offset,
		remaining,
	}
}
