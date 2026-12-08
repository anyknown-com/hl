import { chooseBranch } from "./choose-branch"
import { formatNumber } from "./format-number"
import { pushPart } from "./push-part"
import type { MessageArgs, MessageNode, MessagePart } from "./types"

export function formatToParts(nodes: MessageNode[], locale: string, args: MessageArgs): MessagePart[] {
	const parts: MessagePart[] = []

	for (const node of nodes) {
		if (node.type === "literal") {
			pushPart(parts, { type: "literal", value: node.value })
			continue
		}

		const { name } = node
		const value = args[name]

		if (value === undefined) {
			pushPart(parts, { type: "argument", name, value: `{${name}}` })
		} else if (node.type === "argument") {
			pushPart(parts, { type: "argument", name, value: String(value) })
		} else if (node.type === "pound") {
			pushPart(parts, { type: "argument", name, value: formatNumber(locale, Number(value)) })
		} else {
			for (const part of formatToParts(chooseBranch(node, locale, value), locale, args)) pushPart(parts, part)
		}
	}

	return parts
}
