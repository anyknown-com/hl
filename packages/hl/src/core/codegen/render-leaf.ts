import type { AccessorLeaf } from "../types"

export function renderLeaf(leaf: AccessorLeaf, name: string, indent: string): string[] {
	const key = JSON.stringify(leaf.key)

	if (leaf.kind === "map") return [`${indent}${name}: map(${key}),`]

	if (leaf.kind === "message") return [`${indent}${name}: message<${leaf.args}>(${key}),`]

	return [`${indent}get ${name}() {`, `${indent}\treturn hl.format(${key})`, `${indent}},`]
}
