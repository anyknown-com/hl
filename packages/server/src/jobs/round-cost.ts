import type { Usage } from "@anyknown/hl/core"
import { BATCH_DISCOUNT, PRICES_PER_MTOK } from "./prices"
import type { JobKind } from "./types"

export function roundCost({ input, cacheWrite, cacheRead, output }: Usage, kind: JobKind): number {
	const price = PRICES_PER_MTOK
	const write = kind === "batch" ? price.cacheWrite1h : price.cacheWrite5m
	const full = input * price.input + cacheWrite * write + cacheRead * price.cacheRead + output * price.output

	return (full / 1_000_000) * (kind === "batch" ? BATCH_DISCOUNT : 1)
}
