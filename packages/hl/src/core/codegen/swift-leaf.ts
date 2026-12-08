import type { AccessorLeaf } from "../types"
import { swiftMemberName } from "./swift-member-name"
import { swiftTypeName } from "./swift-type-name"

export function swiftLeaf(leaf: AccessorLeaf): AccessorLeaf {
	const last = leaf.path.length - 1

	const path = leaf.path.map((segment, index) =>
		index < last || leaf.kind === "map" ? swiftTypeName(segment) : swiftMemberName(segment),
	)

	return { ...leaf, path }
}
