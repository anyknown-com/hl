import { joinPath } from "../path/join-path"
import { messagesSchema } from "../schemas"
import type { Files, Messages } from "../types"
import { readJsonTree } from "./read-json-tree"

export function readLocale(files: Files, catalog: string, locale: string): Messages {
	const namespaces = [...readJsonTree(files, joinPath(catalog, locale), messagesSchema)]

	return new Map(
		namespaces.flatMap(([namespace, messages]) =>
			Object.entries(messages).map(([key, message]) => [`${namespace}.${key}`, message] as const),
		),
	)
}
