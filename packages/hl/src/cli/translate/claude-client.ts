import Anthropic from "@anthropic-ai/sdk"
import { directClient } from "../../core/translate/direct-client"
import type { ModelClient } from "../../core/translate/types"
import { askBatch } from "./ask-batch"
import { askDirect } from "./ask-direct"

export function claudeClient(
	model: string,
	batchThreshold: number,
	anthropic = new Anthropic(),
): ModelClient {
	const direct = directClient(askDirect(anthropic, model))
	const batch = askBatch(anthropic, model)

	return (batches) => (batches.length > batchThreshold ? batch(batches) : direct(batches))
}
