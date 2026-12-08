import { joinPath } from "../path/join-path"
import { splitKey } from "../project/split-key"
import type { Project } from "../types"
import { sortKeys } from "./sort-keys"

export function namespaceFile(
	{ config, catalog }: Project,
	locale: string,
	namespace: string,
): [string, string] {
	const messages = [...catalog.messages.get(locale)!].flatMap(([fullKey, message]) => {
		const [name, key] = splitKey(fullKey)

		return name === namespace ? [[key, message] as const] : []
	})

	return [
		joinPath(config.catalog, locale, `${namespace}.json`),
		`${JSON.stringify(sortKeys(Object.fromEntries(messages)), null, "\t")}\n`,
	]
}
