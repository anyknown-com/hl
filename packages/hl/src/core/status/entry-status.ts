import { splitKey } from "../project/split-key"
import type { Entry, StatusRun } from "./types"

export function entryStatus({ config, catalog, lock, hashes, problems }: StatusRun, key: string): Entry {
	const [namespace, name] = splitKey(key)
	const inSource = catalog.messages.get(config.source)!.has(key)
	const present = config.locales.filter((locale) => catalog.messages.get(locale)!.has(key))
	const translated = present.filter((locale) => !config.human.includes(locale))

	return {
		key,
		description: catalog.meta.get(namespace)?.descriptions?.[name],
		messages: Object.fromEntries(present.map((locale) => [locale, catalog.messages.get(locale)!.get(key)!])),
		missing: inSource ? config.locales.filter((locale) => !present.includes(locale)) : [],
		stale: inSource ? translated.filter((locale) => lock[locale]?.[key] !== hashes.get(key)) : [],
		problems: problems.get(key) ?? [],
	}
}
