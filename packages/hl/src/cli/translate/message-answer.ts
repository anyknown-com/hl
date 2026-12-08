import type { BetaMessage } from "@anthropic-ai/sdk/resources/beta/messages/messages"
import type { Answer } from "../../core/translate/types"
import { OUTPUT_FORMAT } from "./constants"

export function messageAnswer({ stop_reason, content, usage }: BetaMessage): Answer {
	const text = content.find((block) => block.type === "text")

	return {
		translation: stop_reason === "end_turn" && text !== undefined ? OUTPUT_FORMAT.parse(text.text) : null,
		usage: {
			input: usage.input_tokens,
			cacheWrite: usage.cache_creation_input_tokens ?? 0,
			cacheRead: usage.cache_read_input_tokens ?? 0,
			output: usage.output_tokens,
		},
	}
}
