import Anthropic from "@anthropic-ai/sdk"
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod"
import {
	DEFAULT_MODEL,
	EFFORT,
	FALLBACK_BETA,
	MAX_TOKENS,
	SYSTEM_PROMPT,
} from "../../core/translate/constants"
import { translationSchema } from "../../core/translate/schemas"
import type { ModelClient } from "../../core/translate/types"

export function claudeClient(model: string): ModelClient {
	const client = new Anthropic()
	const tuned = model === DEFAULT_MODEL

	return async (batch) => {
		const stream = client.beta.messages.stream({
			model,
			max_tokens: MAX_TOKENS,
			betas: tuned ? [FALLBACK_BETA] : undefined,
			fallbacks: tuned ? "default" : undefined,
			output_config: { effort: tuned ? EFFORT : undefined, format: betaZodOutputFormat(translationSchema) },
			system: SYSTEM_PROMPT,
			messages: [{ role: "user", content: JSON.stringify(batch) }],
		})

		return (await stream.finalMessage()).parsed_output
	}
}
