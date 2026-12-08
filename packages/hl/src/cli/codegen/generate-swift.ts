import { GENERATED_HEADER } from "../constants"
import type { AccessorLeaf } from "../types"
import { accessorTree } from "./accessor-tree"
import { renderSwiftTree } from "./render-swift-tree"
import { swiftLeaf } from "./swift-leaf"

export function generateSwift(leaves: AccessorLeaf[]): [string, string][] {
	const files = [...accessorTree(leaves.map(swiftLeaf))].map(([name, node]): [string, string] => [
		`${name}.swift`,
		[
			GENERATED_HEADER,
			"import HL",
			"",
			"extension L {",
			...renderSwiftTree(new Map([[name, node]]), 1),
			"}",
			"",
		].join("\n"),
	])

	return [["L.swift", `${GENERATED_HEADER}\npublic enum L {}\n`], ...files]
}
