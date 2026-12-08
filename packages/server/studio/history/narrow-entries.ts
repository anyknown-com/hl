import type { HistoryEntry } from "./types"

export function narrowEntries(
	entries: HistoryEntry[],
	only: string | undefined,
	shown: string[],
): HistoryEntry[] {
	return entries.flatMap((entry) => {
		const changes = entry.changes
			.filter(({ key }) => only === undefined || key === only)
			.map((change) => ({
				...change,
				messages: Object.fromEntries(
					Object.entries(change.messages).filter(([locale]) => shown.includes(locale)),
				),
			}))
			.filter(({ description, messages }) => description !== undefined || Object.keys(messages).length > 0)

		return changes.length === 0 && (only !== undefined || entry.changes.length > 0)
			? []
			: [{ ...entry, changes }]
	})
}
