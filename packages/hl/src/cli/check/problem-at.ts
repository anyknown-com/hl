import { join, relative } from "node:path"
import { splitKey } from "../project/split-key"

export function problemAt(catalog: string, locale: string, fullKey: string, problem: string): string {
	const [namespace, key] = splitKey(fullKey)

	return `${relative(process.cwd(), join(catalog, locale, `${namespace}.json`))}:${key}: ${problem}`
}
