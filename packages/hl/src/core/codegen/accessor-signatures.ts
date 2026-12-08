import { targetMessages } from "../build/target-messages"
import { readCatalog } from "../project/read-catalog"
import type { ProjectInput } from "../types"
import { accessorLeaves } from "./accessor-leaves"

export function accessorSignatures({ config, files }: ProjectInput): Map<string, string> {
	const catalog = readCatalog(config, files)
	const source = catalog.messages.get(config.source)!

	const leaves = Object.values(config.targets)
		.filter(({ ts, swift }) => ts !== undefined || swift !== undefined)
		.flatMap(({ include }) => accessorLeaves(targetMessages(source, include), catalog.meta))

	return new Map(leaves.map(({ key, kind, args }) => [key, args === "" ? kind : args]))
}
