import type { Answer, Batch } from "@anyknown/hl/core"
import { askDirect, NO_ANSWER } from "@anyknown/hl/claude"
import { DEFAULT_MODEL, directClient } from "@anyknown/hl/core"
import type { Env } from "../types"
import { anthropic } from "./anthropic"
import { errorMessage } from "./error-message"

export async function askRound(env: Env, batches: Batch[]): Promise<{ answers: Answer[]; errors: string[] }> {
	const ask = askDirect(anthropic(env), DEFAULT_MODEL)
	const errors: string[] = []

	const answer = (batch: Batch) =>
		ask(batch).catch((error: unknown) => {
			errors.push(errorMessage(error))

			return NO_ANSWER
		})

	return { answers: await directClient(answer)(batches), errors }
}
