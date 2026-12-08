import type Anthropic from "@anthropic-ai/sdk"
import { DEFAULT_MODEL, FALLBACK_BETA } from "../../core/translate/constants"
import type { Answer, Batch } from "../../core/translate/types"
import { DIRECT_CACHE } from "./constants"
import { messageAnswer } from "./message-answer"
import { requestParams } from "./request-params"

export function askDirect(anthropic: Anthropic, model: string): (batch: Batch) => Promise<Answer> {
	const tuned = model === DEFAULT_MODEL

	return async (batch) => {
		const stream = anthropic.beta.messages.stream({
			...requestParams(model, batch, DIRECT_CACHE),
			betas: tuned ? [FALLBACK_BETA] : undefined,
			fallbacks: tuned ? "default" : undefined,
		})

		return messageAnswer(await stream.finalMessage())
	}
}
