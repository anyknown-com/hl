import { META_DIR } from "../constants"
import { joinPath } from "../path/join-path"
import { splitKey } from "../project/split-key"
import type { Catalog, Config } from "../types"

export function descriptionFiles(config: Config, catalog: Catalog, fullKeys: string[]): [string, string][] {
	const described = fullKeys.filter((fullKey) => {
		const [namespace, name] = splitKey(fullKey)

		return catalog.meta.get(namespace)?.descriptions?.[name] !== undefined
	})

	for (const fullKey of described) {
		const [namespace, name] = splitKey(fullKey)

		delete catalog.meta.get(namespace)!.descriptions![name]
	}

	return [...new Set(described.map((fullKey) => splitKey(fullKey)[0]))].map((namespace) => [
		joinPath(config.catalog, META_DIR, `${namespace}.json`),
		`${JSON.stringify(catalog.meta.get(namespace), null, "\t")}\n`,
	])
}
