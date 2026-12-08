import { OVERSCAN } from "./constants"
import type { View } from "./types"

export function visibleRange({ top, height, row }: View, count: number): [number, number] {
	const start = Math.max(0, Math.floor(top / row) - OVERSCAN)
	const end = Math.min(count, Math.ceil((top + height) / row) + OVERSCAN)

	return [start, end]
}
