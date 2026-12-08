import type { Entry } from "./types"

export function stepKey(entries: Entry[], selected: string | undefined, step: number): number {
	const index = entries.findIndex(({ key }) => key === selected)

	return index === -1 ? 0 : Math.min(entries.length - 1, Math.max(0, index + step))
}
