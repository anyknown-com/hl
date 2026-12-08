import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	useSyncExternalStore,
	type ReactNode,
} from "react"
import type { I18n, I18nState, Messages, Vars } from "./i18n"

interface Context {
	i18n: I18n
	/** The state at provider creation; hydration must render with it, not with what changed since. */
	server: I18nState
}

const I18nContext = createContext<Context | null>(null)

export interface I18nProviderProps {
	i18n: I18n
	/** Server-negotiated locale (see `negotiateFromRequest`); pass the same value on both sides. */
	initialLocale?: string
	/** Remote messages the server rendered with, so hydration doesn't flash bundled text. */
	initialMessages?: Messages
	children?: ReactNode
}

/** Provides `i18n` to `useT` / `useLocale` and runs `i18n.refresh()` once mounted. */
export function I18nProvider({ i18n, initialLocale, initialMessages, children }: I18nProviderProps) {
	const [server] = useState(() => {
		if (initialLocale) i18n.hydrate(initialLocale, initialMessages)

		return i18n.getState()
	})

	const context = useMemo(() => ({ i18n, server }), [i18n, server])

	useEffect(() => {
		void i18n.refresh()
	}, [i18n])

	return <I18nContext.Provider value={context}>{children}</I18nContext.Provider>
}

function useI18nState(): [I18n, I18nState] {
	const context = useContext(I18nContext)

	if (!context) throw new Error("useT/useLocale outside I18nProvider")

	const { i18n, server } = context
	const state = useSyncExternalStore(i18n.subscribe, i18n.getState, () => server)

	return [i18n, state]
}

/** `t(key, vars?)`; re-renders the caller when the locale or its dictionary changes. */
export function useT(): (key: string, vars?: Vars) => string {
	const [i18n, state] = useI18nState()

	// Translates the snapshot React is rendering, which during hydration is the server's.
	return useCallback((key: string, vars?: Vars) => i18n.translate(state, key, vars), [i18n, state])
}

/** `[locale, setLocale, supported]`. */
export function useLocale(): [
	locale: string,
	setLocale: (locale: string) => Promise<void>,
	supported: readonly string[],
] {
	const [i18n, state] = useI18nState()

	return [state.locale, i18n.setLocale, state.supported]
}
