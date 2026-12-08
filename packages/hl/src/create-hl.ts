import { LOCALE_KEY } from "./constants"
import { formatMessage, formatToParts, parseMessage } from "./message"
import type { MessageNode } from "./message"
import { negotiate } from "./negotiate"
import { readStorage } from "./read-storage"
import { sameArgumentNames } from "./same-argument-names"
import { toLayer } from "./to-layer"
import type {
	Bundle,
	Hl,
	HlOptions,
	Layer,
	Manifest,
	RemoteLayer,
	StoredBundle,
	StoredManifest,
} from "./types"
import { writeStorage } from "./write-storage"

export async function createHl(options: HlOptions): Promise<Hl> {
	const { project, target, baseUrl, locales, sourceLocale, fallbackLocale, bundles } = options
	const root = `${baseUrl}/${project}/${target}/`
	const storageKey = `hl:${project}/${target}`
	const bundled = new Map<string, Layer>()
	const parsed = new Map<string, MessageNode[] | undefined>()
	const listeners = new Set<() => void>()
	let stored = readStorage<StoredManifest>(storageKey)
	let remote: RemoteLayer | undefined
	let current = ""
	let requested = ""

	const notify = () => {
		for (const listener of listeners) listener()
	}

	const stale = (builtAt: string, locale: string) =>
		Date.parse(builtAt) < Date.parse(bundled.get(locale)?.builtAt ?? "")

	const parse = (text: string | undefined) => {
		if (text === undefined) return undefined

		if (!parsed.has(text)) {
			try {
				parsed.set(text, parseMessage(text))
			} catch {
				parsed.set(text, undefined)
			}
		}

		return parsed.get(text)
	}

	const resolve = (key: string): [MessageNode[], string] | undefined => {
		const fresh = parse(remote?.messages.get(key))

		for (const locale of [current, fallbackLocale, sourceLocale]) {
			const shipped = parse(bundled.get(locale)?.messages.get(key))

			if (shipped) return fresh && sameArgumentNames(fresh, shipped) ? [fresh, current] : [shipped, locale]
		}

		return undefined
	}

	const load = async (locale: string) => {
		const bundle = bundled.has(locale) ? undefined : await bundles[locale]?.()

		if (bundle) bundled.set(locale, toLayer(bundle))
	}

	const readRemote = (locale: string): RemoteLayer | undefined => {
		const saved = readStorage<StoredBundle>(`${storageKey}/${locale}`)

		return saved && !stale(saved.builtAt, locale) ? { ...toLayer(saved), hash: saved.hash } : undefined
	}

	const switchTo = async (locale: string) => {
		requested = locale
		await load(locale)

		if (locale !== requested) return

		current = locale
		remote = readRemote(locale)
		globalThis.document?.documentElement.setAttribute("lang", locale)
	}

	const sync = async ({ builtAt, locales: hashes }: Manifest) => {
		const locale = current
		const hash = hashes[locale]

		if (!hash || stale(builtAt, locale)) {
			if (remote) {
				remote = undefined
				writeStorage(`${storageKey}/${locale}`, null)
				notify()
			}

			return
		}

		if (hash === remote?.hash) return

		const bundle: Bundle = await (await fetch(`${root}v/${hash}/${locale}.json`)).json()
		const layer = { ...toLayer(bundle), hash }

		writeStorage(`${storageKey}/${locale}`, { ...bundle, hash })

		if (locale !== current) return

		remote = layer
		notify()
	}

	const refresh = async () => {
		if (baseUrl === undefined) return

		try {
			const headers: Record<string, string> = stored?.etag ? { "If-None-Match": stored.etag } : {}
			const response = await fetch(`${root}manifest.json`, { headers })

			if (response.status === 200) {
				stored = { etag: response.headers.get("ETag") ?? "", manifest: await response.json() }
				writeStorage(storageKey, stored)
			}

			if (stored) await sync(stored.manifest)
		} catch {}
	}

	const hl: Hl = {
		locale: () => current,

		async setLocale(locale) {
			const next = negotiate([locale], locales, fallbackLocale)

			writeStorage(LOCALE_KEY, next)
			await switchTo(next)
			notify()
			void refresh()
		},

		format(key, args = {}) {
			const found = resolve(key)

			return found ? formatMessage(...found, args) : key
		},

		formatToParts(key, args = {}) {
			const found = resolve(key)

			return found ? formatToParts(...found, args) : [{ type: "literal", value: key }]
		},

		has: (key) => resolve(key) !== undefined,

		subscribe(listener) {
			listeners.add(listener)

			return () => listeners.delete(listener)
		},

		refresh,
	}

	await switchTo(
		negotiate(
			[readStorage<string>(LOCALE_KEY), ...(globalThis.navigator?.languages ?? [])],
			locales,
			fallbackLocale,
		),
	)
	void Promise.all([load(fallbackLocale), load(sourceLocale)]).then(notify, () => {})
	void refresh()

	return hl
}
