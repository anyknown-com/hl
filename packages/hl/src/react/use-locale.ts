import type { LocaleState } from "./types"
import { useHlStore } from "./use-hl-store"

export function useLocale(): LocaleState {
	const { hl, locales } = useHlStore()

	return [hl.locale(), hl.setLocale, locales]
}
