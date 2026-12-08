import { joinPath } from "@anyknown/hl/core"
import type { HistoryFilter } from "./types"

export function historyPath(catalog: string, { key, locale }: HistoryFilter): string {
	const dot = key?.indexOf(".") ?? -1
	const file = dot > 0 ? `${key!.slice(0, dot)}.json` : ""

	return locale === undefined ? catalog : joinPath(catalog, locale, file)
}
