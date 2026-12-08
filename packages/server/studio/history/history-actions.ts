import type { Catalog, Drafts, Entry } from "../types"
import type { HistoryActions } from "./types"

type Studio = {
	catalog: Catalog
	byKey: Map<string, Entry>
	drafts: Drafts
	canEdit: boolean
	onDraft: (entry: Entry, locale: string, text: string) => void
	onOpen: (key: string, locale?: string) => void
}

export function historyActions({ catalog, byKey, drafts, canEdit, onDraft, onOpen }: Studio): HistoryActions {
	const current = (key: string, locale: string) => drafts[key]?.[locale] ?? byKey.get(key)?.messages[locale]

	return {
		hasKey: (key) => byKey.has(key),
		canUse: (key, locale, text) =>
			canEdit && catalog.human.includes(locale) && byKey.has(key) && current(key, locale) !== text,
		onUse: (key, locale, text) => {
			onDraft(byKey.get(key)!, locale, text)
			onOpen(key, locale)
		},
		onOpen: (key) => onOpen(key),
	}
}
