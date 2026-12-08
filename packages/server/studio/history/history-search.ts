import type { HistoryFilter } from "./types"

export function historySearch(filter: HistoryFilter, cursor?: string | null): string {
	const params = new URLSearchParams()

	for (const [name, value] of Object.entries(filter))
		if (value !== undefined && value !== "") params.set(name, value)

	if (cursor !== undefined && cursor !== null) params.set("cursor", cursor)

	return params.size === 0 ? "" : `?${params}`
}
