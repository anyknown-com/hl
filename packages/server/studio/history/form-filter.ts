import type { HistoryFilter } from "./types"

export function formFilter(form: HTMLFormElement): HistoryFilter {
	const data = new FormData(form)
	const value = (name: keyof HistoryFilter) => String(data.get(name) ?? "").trim() || undefined

	return { key: value("key"), locale: value("locale"), author: value("author") }
}
