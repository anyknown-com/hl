import Anthropic from "@anthropic-ai/sdk"
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod"
import { EFFORT, FALLBACK_BETA, MAX_TOKENS, SYSTEM_PROMPT } from "./constants"
import { translationSchema } from "./schemas"
import type { ModelClient } from "./types"

export function claudeClient(model: string): ModelClient {
	const client = new Anthropic()

	return async (batch) => {
		const stream = client.beta.messages.stream({
			model,
			max_tokens: MAX_TOKENS,
			betas: [FALLBACK_BETA],
			fallbacks: "default",
			output_config: { effort: EFFORT, format: betaZodOutputFormat(translationSchema) },
			system: SYSTEM_PROMPT,
			messages: [{ role: "user", content: JSON.stringify(batch) }],
		})

		return (await stream.finalMessage()).parsed_output
	}
}
