import type { Catalog, Config } from "../types"
import { localeProblems } from "./locale-problems"
import { mapProblems } from "./map-problems"

export function checkCatalog(config: Config, catalog: Catalog): string[] {
	const source = catalog.messages.get(config.source)!

	const maps = [...catalog.meta].flatMap(([namespace, meta]) =>
		(meta.maps ?? []).map((prefix) => `${namespace}.${prefix}`),
	)

	return [
		...config.locales.flatMap((locale) => localeProblems(config, catalog, locale)),
		...maps.flatMap((prefix) => mapProblems(config, source, prefix)),
	].toSorted()
}
