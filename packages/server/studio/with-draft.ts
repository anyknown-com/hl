import type { Drafts, Entry } from "./types"

export function withDraft(drafts: Drafts, entry: Entry, locale: string, text: string): Drafts {
	const draft = { ...drafts[entry.key], [locale]: text }
	const next = { ...drafts, [entry.key]: draft }

	if (text === (entry.messages[locale] ?? "")) delete draft[locale]
	if (Object.keys(draft).length === 0) delete next[entry.key]

	return next
}
