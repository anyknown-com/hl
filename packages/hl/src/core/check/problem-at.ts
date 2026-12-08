import { joinPath } from "../path/join-path"
import { splitKey } from "../project/split-key"
import type { Problem } from "../types"

export function problemAt(catalog: string, locale: string, fullKey: string, issue: string): Problem {
	const [namespace, key] = splitKey(fullKey)

	return { file: joinPath(catalog, locale, `${namespace}.json`), key, issue }
}
