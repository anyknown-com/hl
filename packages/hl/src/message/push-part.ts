import type { MessagePart } from "./types"

export function pushPart(parts: MessagePart[], part: MessagePart): void {
	const last = parts.at(-1)

	if (last?.type === "literal" && part.type === "literal") {
		parts[parts.length - 1] = { type: "literal", value: last.value + part.value }
	} else {
		parts.push(part)
	}
}
