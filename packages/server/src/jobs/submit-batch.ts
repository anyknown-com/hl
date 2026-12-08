import type { Batch } from "@anyknown/hl/core"
import { BATCH_CACHE, requestParams } from "@anyknown/hl/claude"
import { DEFAULT_MODEL } from "@anyknown/hl/core"
import type { Env } from "../types"
import { anthropic } from "./anthropic"

export async function submitBatch(env: Env, batches: Batch[], slots: number[]): Promise<string> {
	const requests = batches.map((batch, index) => ({
		custom_id: String(slots[index]),
		params: requestParams(DEFAULT_MODEL, batch, BATCH_CACHE),
	}))

	const { id } = await anthropic(env).beta.messages.batches.create({ requests })

	return id
}
