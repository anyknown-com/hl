import type { Counts } from "./types"

export function requestProgress({ processing, ...ended }: Counts): { done: number; total: number } {
	const done = Object.values(ended).reduce((sum, count) => sum + count, 0)

	return { done, total: done + processing }
}
