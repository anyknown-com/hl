import { useContext, useSyncExternalStore } from "react"
import { HlContext } from "./constants"
import type { HlStore } from "./types"

export function useHlStore(): HlStore {
	const store = useContext(HlContext)

	if (!store) throw new Error("useHl and useLocale need an HlProvider")

	useSyncExternalStore(store.subscribe, store.version, store.version)

	return store
}
