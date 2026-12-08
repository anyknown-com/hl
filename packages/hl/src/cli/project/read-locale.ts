import { join } from "node:path"
import { messagesSchema } from "../schemas"
import type { Messages } from "../types"
import { readJsonTree } from "./read-json-tree"

export function readLocale(catalog: string, locale: string): Messages {
	const namespaces = [...readJsonTree(join(catalog, locale), messagesSchema)]

	return new Map(
		namespaces.flatMap(([namespace, messages]) =>
			Object.entries(messages).map(([key, message]) => [`${namespace}.${key}`, message] as const),
		),
	)
}
