import { formatToParts } from "./format-to-parts"
import type { MessageArgs, MessageNode } from "./types"

export function formatMessage(nodes: MessageNode[], locale: string, args: MessageArgs): string {
	return formatToParts(nodes, locale, args)
		.map((part) => part.value)
		.join("")
}
