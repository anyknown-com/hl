import type { HistoryFilter, KeyChange } from "./types"

export function filterChanges(changes: KeyChange[], { key, locale }: HistoryFilter): KeyChange[] {
	const inLocale = ({ key: name, messages }: KeyChange): KeyChange => ({
		key: name,
		messages: Object.fromEntries(Object.entries(messages).filter(([other]) => other === locale)),
	})

	return changes
		.filter((change) => key === undefined || change.key.startsWith(key))
		.map((change) => (locale === undefined ? change : inLocale(change)))
		.filter((change) => change.description !== undefined || Object.keys(change.messages).length > 0)
}
