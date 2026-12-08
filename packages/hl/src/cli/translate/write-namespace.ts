import { join } from "node:path"
import { writeFile } from "../build/write-file"
import { splitKey } from "../project/split-key"
import type { Project } from "../types"
import { sortKeys } from "./sort-keys"

export function writeNamespace({ config, catalog }: Project, locale: string, namespace: string): string {
	const file = join(config.catalog, locale, `${namespace}.json`)

	const messages = [...catalog.messages.get(locale)!].flatMap(([fullKey, message]) => {
		const [name, key] = splitKey(fullKey)

		return name === namespace ? [[key, message] as const] : []
	})

	writeFile(file, `${JSON.stringify(sortKeys(Object.fromEntries(messages)), null, "\t")}\n`)

	return file
}
