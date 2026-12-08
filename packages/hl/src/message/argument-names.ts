import type { MessageNode } from "./types"

export function argumentNames(nodes: MessageNode[]): string[] {
	const names = nodes.flatMap((node) => {
		if (node.type === "literal" || node.type === "pound") return []

		if (node.type === "argument") return [node.name]

		return [node.name, ...[...node.branches.values()].flatMap(argumentNames)]
	})

	return [...new Set(names)]
}
