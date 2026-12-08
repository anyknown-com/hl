import type { AccessorTree } from "../types"

export function branchAt(tree: AccessorTree, path: string[]): AccessorTree | undefined {
	let node = tree

	for (const segment of path) {
		const child = node.get(segment) ?? new Map()

		if (!(child instanceof Map)) return undefined

		node.set(segment, child)
		node = child
	}

	return node
}
