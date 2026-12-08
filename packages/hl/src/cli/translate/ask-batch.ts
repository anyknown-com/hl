import type Anthropic from "@anthropic-ai/sdk"
import type { Answer, ModelClient } from "../../core/translate/types"
import { BATCH_CACHE, NO_ANSWER } from "./constants"
import { messageAnswer } from "./message-answer"
import { requestParams } from "./request-params"
import { waitForBatch } from "./wait-for-batch"

export function askBatch(anthropic: Anthropic, model: string): ModelClient {
	return async (batches) => {
		const requests = batches.map((batch, index) => ({
			custom_id: String(index),
			params: requestParams(model, batch, BATCH_CACHE),
		}))

		const { id } = await anthropic.beta.messages.batches.create({ requests })
		const answers = new Map<string, Answer>()

		await waitForBatch(anthropic, id)

		for await (const { custom_id, result } of await anthropic.beta.messages.batches.results(id))
			answers.set(custom_id, result.type === "succeeded" ? messageAnswer(result.message) : NO_ANSWER)

		return requests.map(({ custom_id }) => answers.get(custom_id) ?? NO_ANSWER)
	}
}
