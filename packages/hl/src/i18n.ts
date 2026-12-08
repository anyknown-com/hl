import { freshMessages } from "./fresh-messages"
import { hashMessages } from "./hash-messages"
import { setHtmlLang } from "./html-lang"
import { DEFAULT_STORAGE_KEY, negotiate } from "./negotiate"
import {
	clearCookie,
	getCookie,
	getItem,
	getJson,
	navigatorLanguages,
	removeItem,
	setCookie,
	setItem,
} from "./storage"

export type Messages = Record<string, string>
export type Vars = Record<string, string | number>

/** `GET /api/v1/projects/:slug/manifest.json`: what the latest release contains. */
export interface Manifest {
	source_locale: string
	locales: string[]
	version: number
	/** Milliseconds since the Unix epoch. */
	published_at: number
	etags: Record<string, string>
}

export interface I18nOptions {
	/** Service origin, e.g. `https://hl.anyknown.com`. */
	baseUrl: string
	/** Project slug on the service. */
	project: string
	/** Used when no preference matches; also the last dictionary `t()` looks in. */
	fallbackLocale: string
	/** Dictionaries shipped with the app, keyed by locale: first paint, offline, missing keys. */
	bundled?: Record<string, Messages>
	/** localStorage key and cookie name that remember the chosen locale. Default `hl.locale`. */
	storageKey?: string
	/** Preferred locales, consulted after the remembered choice. Default `navigator.languages`. */
	detect?: () => readonly string[]
}

export interface I18nState {
	locale: string
	/**
	 * Published locales (manifest order), then bundled ones (declared order), then the fallback,
	 * each once. The Swift package builds the same list.
	 */
	supported: readonly string[]
	/** Remote dictionary for `locale`; empty until loaded. */
	messages: Messages
	/** The visitor picked `locale` (setLocale), as opposed to it following the browser's languages. */
	chosen: boolean
}

export interface I18n {
	/** Translates `key`, replacing `{name}` with `vars.name`. Never throws; unknown keys echo back. */
	t(key: string, vars?: Vars): string
	/** `t` against a given state, e.g. a snapshot React rendered with, instead of the live one. */
	translate(state: I18nState, key: string, vars?: Vars): string
	getState(): I18nState
	subscribe(listener: () => void): () => void
	/** Switches locale, remembers it (localStorage + cookie), then loads its dictionary. */
	setLocale(locale: string): Promise<void>
	/** Forgets the remembered choice and goes back to the browser's languages. */
	followSystem(): Promise<void>
	/**
	 * Starts from a server-negotiated locale (and its messages) without remembering it, so the
	 * first client render matches the server. Call before rendering; it does not notify.
	 */
	hydrate(locale: string, messages?: Messages): void
	/** Fetches the manifest, re-negotiates unless a locale was chosen, revalidates the dictionary. */
	refresh(): Promise<void>
}

interface Cached {
	etag: string
	messages: Messages
	/** `hashMessages` of the bundled fallback dictionary the entry was stored under. */
	bundle?: string
}

const unquote = (etag: string) => etag.replace(/^W\//, "").replaceAll('"', "")

function lookup(dict: Messages | undefined, key: string): string | undefined {
	return dict && Object.hasOwn(dict, key) ? dict[key] : undefined
}

function sameList(a: readonly string[], b: readonly string[]): boolean {
	return a.length === b.length && a.every((v, i) => v === b[i])
}

export function createI18n(options: I18nOptions): I18n {
	const { project, fallbackLocale, bundled = {}, storageKey = DEFAULT_STORAGE_KEY } = options
	const detect = options.detect ?? navigatorLanguages
	const api = `${options.baseUrl.replace(/\/+$/, "")}/api/v1/projects/${encodeURIComponent(project)}`
	// Cache entries are per service and project: two servers may host the same slug.
	const cacheKey = (name: string) => `${storageKey}:${api}:${name}`
	const manifestKey = cacheKey("manifest")
	const listeners = new Set<() => void>()
	const memory = new Map<string, Cached | undefined>()
	const bundle = hashMessages(bundled[fallbackLocale])
	let manifest: Manifest | undefined
	// Only the latest request may commit: an older response that lands later is dropped.
	let requests = 0
	const latestFetch = new Map<string, number>()
	let latestRefresh = 0
	// Once a locale is chosen (setLocale) or handed over by the server (hydrate), stop guessing.
	let pinned = false

	const candidates = () => [getItem(storageKey), getCookie(storageKey), ...detect()]

	const supportedFrom = (m: Manifest | undefined, extra: string[] = []) => [
		...new Set([...(m?.locales ?? []), ...Object.keys(bundled), fallbackLocale, ...extra]),
	]

	function cached(locale: string): Cached | undefined {
		if (!memory.has(locale)) memory.set(locale, getJson(cacheKey(locale)))

		return memory.get(locale)
	}

	function store(locale: string, entry: Cached): void {
		memory.set(locale, entry)
		setItem(cacheKey(locale), JSON.stringify(entry))
	}

	const usable = (entry: Cached | undefined) =>
		freshMessages(
			entry?.messages ?? {},
			cached(fallbackLocale)?.messages,
			bundled[fallbackLocale],
			entry?.bundle === bundle,
		)

	const initialSupported = supportedFrom(getJson<Manifest>(manifestKey))
	const initialLocale = negotiate(candidates(), initialSupported, fallbackLocale)

	let state: I18nState = {
		locale: initialLocale,
		supported: initialSupported,
		messages: usable(cached(initialLocale)),
		chosen: Boolean(getItem(storageKey) ?? getCookie(storageKey)),
	}

	setHtmlLang(state.locale)

	function update(next: Partial<I18nState>): void {
		const prev = state

		state = { ...state, ...next }

		if (state.locale !== prev.locale) setHtmlLang(state.locale)

		for (const listener of listeners) listener()
	}

	function switchTo(locale: string, chosen = state.chosen): void {
		if (locale !== state.locale) update({ locale, chosen, messages: usable(cached(locale)) })
		else if (chosen !== state.chosen) update({ chosen })
	}

	// 200 → the new cache entry; 304, unpublished, superseded, or any failure → undefined.
	async function fetchLocale(locale: string, entry: Cached | undefined) {
		const id = ++requests

		latestFetch.set(locale, id)

		if (manifest) {
			if (!manifest.locales.includes(locale)) return undefined

			const etag = manifest.etags[locale]

			if (entry?.etag && etag && unquote(etag) === unquote(entry.etag)) return undefined
		}

		try {
			const res = await fetch(`${api}/locales/${encodeURIComponent(locale)}.json`, {
				headers: entry?.etag ? { "if-none-match": entry.etag } : {},
			})

			if (!res.ok) return undefined

			const messages = (await res.json()) as Messages

			if (latestFetch.get(locale) !== id) return undefined

			const fresh = { etag: res.headers.get("etag") ?? "", messages, bundle }

			store(locale, fresh)

			return fresh
		} catch {
			return undefined
		}
	}

	async function revalidate(locale: string): Promise<void> {
		const source = locale === fallbackLocale ? undefined : fetchLocale(fallbackLocale, cached(fallbackLocale))

		const fetched = await fetchLocale(locale, cached(locale))

		await source

		// Re-read the cache after the fetch: a newer request or hydrate() may have replaced it.
		const entry = fetched ?? cached(locale)

		if (!entry || state.locale !== locale) return

		const next = usable(entry)

		if (next !== state.messages) update({ messages: next })
	}

	async function fetchManifest(): Promise<Manifest | undefined> {
		try {
			const res = await fetch(`${api}/manifest.json`)

			if (!res.ok) return undefined

			return (await res.json()) as Manifest
		} catch {
			return undefined
		}
	}

	function translate(from: I18nState, key: string, vars?: Vars): string {
		const template =
			lookup(from.messages, key) ??
			lookup(bundled[from.locale], key) ??
			lookup(bundled[fallbackLocale], key) ??
			key

		return Object.entries(vars ?? {}).reduce(
			(s, [name, value]) => s.replaceAll(`{${name}}`, String(value)),
			template,
		)
	}

	return {
		t: (key, vars) => translate(state, key, vars),

		translate,

		getState: () => state,

		subscribe(listener) {
			listeners.add(listener)

			return () => {
				listeners.delete(listener)
			}
		},

		async setLocale(requested) {
			const locale = negotiate([requested], state.supported, fallbackLocale)

			pinned = true
			setItem(storageKey, locale)
			setCookie(storageKey, locale)
			switchTo(locale, true)
			await revalidate(locale)
		},

		async followSystem() {
			pinned = false
			removeItem(storageKey)
			clearCookie(storageKey)
			switchTo(negotiate(detect(), state.supported, fallbackLocale), false)
			await revalidate(state.locale)
		},

		hydrate(locale, messages) {
			pinned = true
			// Only inputs the server also has: no storage, no cached manifest.
			state = {
				locale,
				supported: supportedFrom(undefined, [locale]),
				messages: messages ?? {},
				chosen: false,
			}

			setHtmlLang(locale)

			// Becomes the cache for `locale` in memory, without an ETag: it is not the stored body.
			if (messages) memory.set(locale, { etag: "", messages, bundle })
		},

		async refresh() {
			const id = ++latestRefresh
			const fresh = await fetchManifest()

			if (id !== latestRefresh) return // A newer refresh() owns the manifest and dictionary.

			if (fresh) {
				manifest = fresh
				setItem(manifestKey, JSON.stringify(fresh))
				const supported = supportedFrom(fresh, pinned ? [state.locale] : [])

				if (!sameList(supported, state.supported)) update({ supported })
				if (!pinned) switchTo(negotiate(candidates(), supported, fallbackLocale))
			}

			await revalidate(state.locale)
		},
	}
}
