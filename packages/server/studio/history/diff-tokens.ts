import { messageParts } from "../message-parts"
import { WORD } from "./constants"
import type { Token } from "./types"

export function diffTokens(message: string): Token[] {
	return messageParts(message).flatMap((part): Token[] =>
		part.kind === "text"
			? [...part.text.matchAll(WORD)].map((word) => ({
					kind: "text",
					text: word[0],
					at: part.at + word.index,
				}))
			: [part],
	)
}
