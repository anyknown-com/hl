import type { Entry } from "@anyknown/hl/core"
import type { Match } from "./types"

export function entryMatches(entry: Entry, { key, text, locales, missing, stale, errors }: Match): boolean {
	const messages =
		locales === undefined
			? Object.values(entry.messages)
			: locales.map((locale) => entry.messages[locale] ?? "")

	const needle = text?.toLowerCase() ?? ""
	const found = [entry.key, ...messages].some((value) => value.toLowerCase().includes(needle))

	const listed = (flagged: string[]) =>
		locales === undefined ? flagged.length > 0 : flagged.some((locale) => locales.includes(locale))

	if (key !== undefined && !entry.key.startsWith(key)) return false
	if (!found) return false
	if (missing === true && !listed(entry.missing)) return false
	if (stale === true && !listed(entry.stale)) return false

	return errors !== true || entry.problems.length > 0
}
