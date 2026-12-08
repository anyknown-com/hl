import { SWIFT_INDENT } from "../constants"
import type { AccessorTree } from "../types"
import { renderSwiftLeaf } from "./render-swift-leaf"

export function renderSwiftTree(tree: AccessorTree, depth: number): string[] {
	const indent = SWIFT_INDENT.repeat(depth)
	const entries = [...tree].toSorted(([a], [b]) => (a < b ? -1 : 1))

	return entries.flatMap(([name, node]) =>
		node instanceof Map
			? [`${indent}public enum ${name} {`, ...renderSwiftTree(node, depth + 1), `${indent}}`]
			: renderSwiftLeaf(node, name, indent),
	)
}
