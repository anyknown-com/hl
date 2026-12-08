import type { Entry } from "@anyknown/hl/core"
import type { Filter } from "./types"

export function entryMatches(entry: Entry, { key, text, locale, missing, stale, errors }: Filter): boolean {
	const messages = locale === undefined ? Object.values(entry.messages) : [entry.messages[locale] ?? ""]
	const needle = text?.toLowerCase() ?? ""
	const found = [entry.key, ...messages].some((value) => value.toLowerCase().includes(needle))
	const listed = (locales: string[]) => (locale === undefined ? locales.length > 0 : locales.includes(locale))

	if (key !== undefined && !entry.key.startsWith(key)) return false
	if (!found) return false
	if (missing === true && !listed(entry.missing)) return false
	if (stale === true && !listed(entry.stale)) return false

	return errors !== true || entry.problems.length > 0
}
