import { GENERATED_HEADER } from "../constants"
import type { AccessorLeaf, Config, Target } from "../types"
import { accessorTree } from "./accessor-tree"
import { renderSwiftStore } from "./render-swift-store"
import { renderSwiftTree } from "./render-swift-tree"
import { swiftLeaf } from "./swift-leaf"

export function generateSwift(leaves: AccessorLeaf[], config: Config, target: Target): [string, string][] {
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

	const root = [
		GENERATED_HEADER,
		"import Foundation",
		"import HL",
		"",
		"public enum L {",
		...renderSwiftStore(config, target),
		"}",
		"",
	]

	return [["L.swift", root.join("\n")], ...files]
}
