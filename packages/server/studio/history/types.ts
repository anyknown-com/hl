import type { z } from "zod"
import type { historyFilterSchema } from "../../src/history/schemas"
import type { HistoryEntry, HistoryPage } from "../../src/history/types"
import type { Part } from "../types"

export type { Edit, HistoryEntry, HistoryPage, KeyChange, Published } from "../../src/history/types"

export type HistoryFilter = z.output<typeof historyFilterSchema>

export type Token = Part

export type Run = { changed: boolean; tokens: Token[] }

export type Side = "before" | "after"

export type Feed = Omit<HistoryPage, "entries"> & {
	entries: HistoryEntry[]
	status: "loading" | "done" | number
}

export type HistoryActions = {
	hasKey: (key: string) => boolean
	canUse: (key: string, locale: string, text: string) => boolean
	onUse: (key: string, locale: string, text: string) => void
	onOpen: (key: string) => void
	onAuthor?: (login: string) => void
}

export type TextUse = { label: string; allowed: (text: string) => boolean; apply: (text: string) => void }
