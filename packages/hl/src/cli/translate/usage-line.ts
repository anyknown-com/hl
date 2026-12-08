import type { Usage } from "../../core/translate/types"

export function usageLine({ input, cacheWrite, cacheRead, output }: Usage): string {
	return `usage: ${input} input, ${cacheWrite} cache write, ${cacheRead} cache read, ${output} output tokens\n`
}
