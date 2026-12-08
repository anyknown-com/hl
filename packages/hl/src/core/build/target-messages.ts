import { splitKey } from "../project/split-key"
import type { Messages } from "../types"

export function targetMessages(messages: Messages, include: string[]): Messages {
	const included = (key: string) => {
		const [namespace] = splitKey(key)

		return include.some((prefix) => namespace === prefix || namespace.startsWith(`${prefix}/`))
	}

	return new Map([...messages].filter(([key]) => included(key)).toSorted(([a], [b]) => (a < b ? -1 : 1)))
}
