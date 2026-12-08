import { historySearch } from "./history-search"
import type { HistoryFilter, HistoryPage } from "./types"

export async function loadHistory(
	filter: HistoryFilter,
	cursor: string | null,
): Promise<HistoryPage | number> {
	const response = await fetch(`/api/history${historySearch(filter, cursor)}`).catch(() => undefined)

	if (response === undefined) return 0

	return response.ok ? response.json() : response.status
}
