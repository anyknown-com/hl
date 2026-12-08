import type { Hl } from "../types"
import { useHlStore } from "./use-hl-store"

export function useHl(): Hl {
	return useHlStore().hl
}
