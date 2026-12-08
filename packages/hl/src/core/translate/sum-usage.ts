import { NO_USAGE } from "./constants"
import type { Usage } from "./types"

export function sumUsage(usages: Usage[]): Usage {
	return usages.reduce(
		(sum, usage) => ({
			input: sum.input + usage.input,
			cacheWrite: sum.cacheWrite + usage.cacheWrite,
			cacheRead: sum.cacheRead + usage.cacheRead,
			output: sum.output + usage.output,
		}),
		NO_USAGE,
	)
}
