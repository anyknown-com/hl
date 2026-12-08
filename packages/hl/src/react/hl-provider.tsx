import { useMemo } from "react"
import { HlContext } from "./constants"
import { createHlStore } from "./create-hl-store"
import type { HlProviderProps } from "./types"

export function HlProvider({ hl, locales, children }: HlProviderProps) {
	const store = useMemo(() => createHlStore(hl, locales), [hl, locales])

	return <HlContext.Provider value={store}>{children}</HlContext.Provider>
}
