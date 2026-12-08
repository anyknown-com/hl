import type { Catalog, Config, Problem } from "../types"
import { localeProblems } from "./locale-problems"
import { mapProblems } from "./map-problems"
import { sortProblems } from "./sort-problems"

export function checkCatalog(config: Config, catalog: Catalog): Problem[] {
	const source = catalog.messages.get(config.source)!

	const maps = [...catalog.meta].flatMap(([namespace, meta]) =>
		(meta.maps ?? []).map((prefix) => `${namespace}.${prefix}`),
	)

	return sortProblems([
		...config.locales.flatMap((locale) => localeProblems(config, catalog, locale)),
		...maps.flatMap((prefix) => mapProblems(config, source, prefix)),
	])
}
