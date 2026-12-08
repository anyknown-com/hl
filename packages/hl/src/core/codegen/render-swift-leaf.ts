import { SWIFT_INDENT } from "../constants"
import type { AccessorLeaf } from "../types"
import { swiftIdentifier } from "./swift-identifier"
import { swiftParameters } from "./swift-parameters"
import { swiftSignature } from "./swift-signature"
import { swiftString } from "./swift-string"

export function renderSwiftLeaf(leaf: AccessorLeaf, name: string, indent: string): string[] {
	const key = swiftString(leaf.key)

	if (leaf.kind === "getter")
		return [`${indent}public static var ${swiftIdentifier(name)}: String { L.store.format(${key}) }`]

	if (leaf.kind === "map") {
		const entry = `${key.slice(0, -1)}\\(id)"`

		return [
			`${indent}public enum ${name} {`,
			`${indent}${SWIFT_INDENT}public static func get(_ id: String) -> String? {`,
			`${indent}${SWIFT_INDENT.repeat(2)}L.store.has(${entry}) ? L.store.format(${entry}) : nil`,
			`${indent}${SWIFT_INDENT}}`,
			`${indent}}`,
		]
	}

	const parameters = swiftParameters(leaf.message)
	const signature = swiftSignature(parameters)
	const values = `[${parameters.map(({ entry }) => entry).join(", ")}]`

	return [
		`${indent}public static func ${swiftIdentifier(name)}(${signature}) -> String {`,
		`${indent}${SWIFT_INDENT}L.store.format(${key}, ${values})`,
		`${indent}}`,
		`${indent}public static func ${name}Parts(${signature}) -> [MessagePart] {`,
		`${indent}${SWIFT_INDENT}L.store.formatToParts(${key}, ${values})`,
		`${indent}}`,
	]
}
