import { targetMessages } from "../build/target-messages"
import { readCatalog } from "../project/read-catalog"
import type { ProjectInput } from "../types"
import { accessorLeaves } from "./accessor-leaves"
import { leafSignature } from "./leaf-signature"

export function accessorSignatures({ config, files }: ProjectInput): Map<string, string> {
	const catalog = readCatalog(config, files)
	const source = catalog.messages.get(config.source)!

	const leaves = Object.values(config.targets)
		.filter(({ ts, swift }) => ts !== undefined || swift !== undefined)
		.flatMap(({ include, swift }) =>
			accessorLeaves(targetMessages(source, include), catalog.meta).map((leaf) => ({
				leaf,
				swift: swift !== undefined,
			})),
		)

	const swiftKeys = new Set(leaves.filter(({ swift }) => swift).map(({ leaf }) => leaf.key))

	return new Map(leaves.map(({ leaf }) => [leaf.key, leafSignature(leaf, swiftKeys.has(leaf.key))]))
}
