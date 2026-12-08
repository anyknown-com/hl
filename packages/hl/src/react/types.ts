import type { ReactNode } from "react"
import type { Hl } from "../types"

export type HlProviderProps = { hl: Hl; locales: readonly string[]; children?: ReactNode }

export type HlStore = {
	hl: Hl
	locales: readonly string[]
	subscribe: (listener: () => void) => () => void
	version: () => number
}

export type LocaleState = [
	locale: string,
	setLocale: (locale: string) => Promise<void>,
	supported: readonly string[],
]
