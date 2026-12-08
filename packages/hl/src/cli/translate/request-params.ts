import type {
	BetaCacheControlEphemeral,
	MessageCreateParamsNonStreaming,
} from "@anthropic-ai/sdk/resources/beta/messages/messages"
import { DEFAULT_MODEL, EFFORT, MAX_TOKENS, SYSTEM_PROMPT } from "../../core/translate/constants"
import type { Batch } from "../../core/translate/types"
import { OUTPUT_FORMAT } from "./constants"

export function requestParams(
	model: string,
	batch: Batch,
	cache: BetaCacheControlEphemeral,
): MessageCreateParamsNonStreaming {
	return {
		model,
		max_tokens: MAX_TOKENS,
		output_config: {
			effort: model === DEFAULT_MODEL ? EFFORT : undefined,
			format: { type: "json_schema", schema: OUTPUT_FORMAT.schema },
		},
		system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: cache }],
		messages: [{ role: "user", content: JSON.stringify(batch) }],
	}
}
