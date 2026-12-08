import type { Hl } from "../types"
import type { HlStore } from "./types"

export function createHlStore(hl: Hl, locales: readonly string[]): HlStore {
	let version = 0

	const subscribe = (listener: () => void) =>
		hl.subscribe(() => {
			version++
			listener()
		})

	return { hl, locales, subscribe, version: () => version }
}
