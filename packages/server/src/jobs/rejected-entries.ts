import type { BatchResult } from "@anyknown/hl/core"
import type { JobEntry } from "./types"

export function rejectedEntries(results: BatchResult[], round: number): JobEntry[] {
	return results.flatMap(({ batch, failed }) =>
		[...failed].map(([key, reason]) => ({
			type: "rejected" as const,
			round,
			locale: batch.targetLocale,
			key: `${batch.namespace}.${key}`,
			reason,
		})),
	)
}
