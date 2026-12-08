import type { Batch } from "@anyknown/hl/core"
import { CHARS_PER_TOKEN, OUTPUT_PER_SOURCE_TOKEN, PROMPT_TOKENS } from "./constants"
import { roundCost } from "./round-cost"
import type { JobKind } from "./types"

const tokens = (value: unknown) => Math.ceil(JSON.stringify(value).length / CHARS_PER_TOKEN)

const sources = ({ messages, sourceLocale }: Batch) =>
	messages.map(({ key, versions }) => ({ key, message: versions[sourceLocale] }))

export function estimateCost(batches: Batch[], kind: JobKind): number {
	const input = batches.reduce((sum, batch) => sum + PROMPT_TOKENS + tokens(batch), 0)
	const output = batches.reduce((sum, batch) => sum + OUTPUT_PER_SOURCE_TOKEN * tokens(sources(batch)), 0)

	return roundCost({ input, cacheWrite: 0, cacheRead: 0, output }, kind)
}
