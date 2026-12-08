import Anthropic from "@anthropic-ai/sdk"
import { askDirect } from "@anyknown/hl/claude"
import { DEFAULT_MODEL, directClient } from "@anyknown/hl/core"
import type { ModelClient } from "@anyknown/hl/core"
import type { ChangeWrite } from "./types"

export function claudeClient({ env, quota, job }: ChangeWrite): ModelClient {
	const ask = directClient(askDirect(new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }), DEFAULT_MODEL))

	return async (batches) => {
		quota.spend(batches.reduce((sum, { messages }) => sum + messages.length, 0))

		const answers = await ask(batches)

		job.answered(batches, answers)

		return answers
	}
}
