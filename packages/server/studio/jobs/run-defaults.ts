import type { Catalog, Filter } from "../types"
import { translatedLocales } from "./translated-locales"
import type { RunRequest } from "./types"

export function runDefaults(catalog: Catalog, filter: Filter, namespaces: string[]): RunRequest {
	const targets = translatedLocales(catalog)
	const shown = targets.filter((locale) => (filter.locales ?? catalog.locales).includes(locale))

	return {
		locales: shown.length === 0 ? targets : shown,
		namespaces: filter.namespace === undefined ? namespaces : [filter.namespace],
	}
}
