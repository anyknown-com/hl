import { historyFilterSchema } from "../../src/history/schemas"
import type { HistoryFilter } from "./types"

export function readHistoryFilter(search: string, locales: string[]): HistoryFilter {
	const parsed = historyFilterSchema.safeParse(Object.fromEntries(new URLSearchParams(search)))
	const filter = parsed.success ? parsed.data : {}

	return { ...filter, locale: locales.includes(filter.locale ?? "") ? filter.locale : undefined }
}
