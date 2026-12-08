import type Anthropic from "@anthropic-ai/sdk"
import type { BetaMessageBatch } from "@anthropic-ai/sdk/resources/beta/messages/batches"
import { setTimeout as sleep } from "node:timers/promises"
import { FIRST_POLL_MS, MAX_POLL_MS } from "./constants"

const statusLine = ({ id, processing_status, request_counts }: BetaMessageBatch) => {
	const counts = Object.entries(request_counts).flatMap(([name, count]) =>
		count > 0 ? [`${count} ${name}`] : [],
	)

	return `batch ${id}: ${[processing_status, ...counts].join(", ")}\n`
}

export async function waitForBatch(anthropic: Anthropic, id: string, delay = FIRST_POLL_MS): Promise<void> {
	const batch = await anthropic.beta.messages.batches.retrieve(id)

	process.stdout.write(statusLine(batch))

	if (batch.processing_status === "ended") return

	await sleep(delay)
	await waitForBatch(anthropic, id, Math.min(delay * 2, MAX_POLL_MS))
}
