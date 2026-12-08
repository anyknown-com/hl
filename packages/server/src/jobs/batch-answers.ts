import type Anthropic from "@anthropic-ai/sdk"
import type { Answer } from "@anyknown/hl/core"
import { messageAnswer, NO_ANSWER } from "@anyknown/hl/claude"

export async function batchAnswers(client: Anthropic, batchId: string, pending: number[]): Promise<Answer[]> {
	const answers = new Map<string, Answer>()

	for await (const { custom_id, result } of await client.beta.messages.batches.results(batchId))
		answers.set(custom_id, result.type === "succeeded" ? messageAnswer(result.message) : NO_ANSWER)

	return pending.map((index) => answers.get(String(index)) ?? NO_ANSWER)
}
