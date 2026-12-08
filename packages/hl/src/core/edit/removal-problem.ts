import { problemAt } from "../check/problem-at"
import { splitKey } from "../project/split-key"
import type { Catalog, Config, Problem } from "../types"
import { keyProblem } from "./key-problem"

export function removalProblem(config: Config, catalog: Catalog, fullKey: string): Problem | undefined {
	const [namespace, name] = splitKey(fullKey)
	const maps = catalog.meta.get(namespace)?.maps ?? []
	const at = (issue: string) => problemAt(config.catalog, config.source, fullKey, issue)

	if (!catalog.messages.get(config.source)!.has(fullKey))
		return keyProblem(config, config.source, fullKey) ?? at("no such key")

	if (!maps.some((prefix) => name.startsWith(`${prefix}/`)))
		return at("code may call this key; only a map entry can be removed here")

	return undefined
}
