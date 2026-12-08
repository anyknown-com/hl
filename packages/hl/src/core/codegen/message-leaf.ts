import type { AccessorLeaf } from "../types"
import { accessorPath } from "./accessor-path"
import { argsType } from "./args-type"

export function messageLeaf(key: string, message: string): AccessorLeaf {
	const args = argsType(message)

	return { kind: args === "" ? "getter" : "message", key, path: accessorPath(key), args, message }
}
