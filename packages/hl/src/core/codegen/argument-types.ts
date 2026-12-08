import type { MessageNode } from "../../message"
import type { ArgumentType } from "../types"

export function argumentTypes(nodes: MessageNode[]): [string, ArgumentType][] {
	return nodes.flatMap((node): [string, ArgumentType][] => {
		if (node.type === "literal" || node.type === "pound") return []

		if (node.type === "argument") return [[node.name, "string"]]

		const type = node.type === "plural" ? "number" : "string"

		return [[node.name, type], ...[...node.branches.values()].flatMap(argumentTypes)]
	})
}
