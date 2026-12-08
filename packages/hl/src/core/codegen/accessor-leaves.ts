import type { AccessorLeaf, Messages, Meta } from "../types"
import { accessorPath } from "./accessor-path"
import { messageLeaf } from "./message-leaf"

export function accessorLeaves(messages: Messages, meta: Map<string, Meta>): AccessorLeaf[] {
	const keys = [...messages.keys()]

	const maps = [...meta]
		.flatMap(([namespace, { maps: prefixes = [] }]) => prefixes.map((prefix) => `${namespace}.${prefix}`))
		.filter((map) => keys.some((key) => key.startsWith(`${map}/`)))

	const inMap = (key: string) => maps.some((map) => key.startsWith(`${map}/`))

	return [
		...maps.map((map): AccessorLeaf => ({
			kind: "map",
			key: `${map}/`,
			path: accessorPath(map),
			args: "",
			message: "",
		})),
		...[...messages].filter(([key]) => !inMap(key)).map(([key, message]) => messageLeaf(key, message)),
	]
}
