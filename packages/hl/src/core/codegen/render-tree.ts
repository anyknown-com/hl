import type { AccessorTree } from "../types"
import { propertyName } from "./property-name"
import { renderLeaf } from "./render-leaf"

export function renderTree(tree: AccessorTree, depth: number): string[] {
	const indent = "\t".repeat(depth)
	const entries = [...tree].toSorted(([a], [b]) => (a < b ? -1 : 1))

	return entries.flatMap(([name, node]) =>
		node instanceof Map
			? [`${indent}${propertyName(name)}: {`, ...renderTree(node, depth + 1), `${indent}},`]
			: renderLeaf(node, propertyName(name), indent),
	)
}
