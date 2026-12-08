import type { AccessorLeaf, AccessorTree } from "../types"
import { branchAt } from "./branch-at"

export function accessorTree(leaves: AccessorLeaf[]): AccessorTree {
	const root: AccessorTree = new Map()

	for (const leaf of leaves) {
		const parent = branchAt(root, leaf.path.slice(0, -1))
		const name = leaf.path.at(-1)!

		if (parent === undefined || parent.has(name)) {
			throw new Error(`${leaf.key}: the accessor ${leaf.path.join(".")} collides with another key`)
		}

		parent.set(name, leaf)
	}

	return root
}
