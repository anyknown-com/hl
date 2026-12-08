/** Default name of the localStorage entry and cookie that remember the chosen locale. */
export const DEFAULT_STORAGE_KEY = "hl.locale"

// Chinese is split by script, not region: Hong Kong and Macau read Traditional like Taiwan.
const TRADITIONAL = /^zh-(hant|hk|mo|tw)\b/i
const SIMPLIFIED = /^zh-(hans|cn|sg|my)\b/i

function lang(tag: string): string {
	return tag.split("-")[0]!.toLowerCase()
}

function find(supported: readonly string[], tag: string): string | undefined {
	const lower = tag.toLowerCase()

	return supported.find((s) => s.toLowerCase() === lower)
}

function scriptTarget(tag: string): string | undefined {
	if (TRADITIONAL.test(tag)) return "zh-TW"
	if (SIMPLIFIED.test(tag)) return "zh-CN"

	return undefined
}

function match(candidate: string, supported: readonly string[]): string | undefined {
	const tag = candidate.trim().replaceAll("_", "-")

	if (!tag || tag === "*") return undefined

	const script = scriptTarget(tag)

	return (
		find(supported, tag) ??
		(script && find(supported, script)) ??
		find(supported, lang(tag)) ??
		supported.find((s) => lang(s) === lang(tag))
	)
}

/**
 * Picks the supported locale for the first candidate that has one, else `fallback`.
 * Per candidate: exact (case-insensitive) → Chinese script (`zh-HK`, `zh-MO`, `zh-Hant*` →
 * `zh-TW`; `zh-Hans*`, `zh-SG` → `zh-CN`), before region stripping so `zh-HK` never lands on
 * a bare (usually Simplified) `zh` → language without region (`en-GB` → `en`) → any supported
 * locale of the same language (`en` → `en-US`; `zh-CN` → `zh-TW` when only that exists).
 */
export function negotiate(
	candidates: readonly (string | null | undefined)[],
	supported: readonly string[],
	fallback: string,
): string {
	for (const candidate of candidates) {
		const hit = candidate ? match(candidate, supported) : undefined

		if (hit) return hit
	}

	return fallback
}

/** Reads one cookie out of a `Cookie` header (or `document.cookie`). */
export function readCookie(header: string | null | undefined, name: string): string | undefined {
	for (const part of (header ?? "").split(";")) {
		const eq = part.indexOf("=")

		if (eq < 0 || part.slice(0, eq).trim() !== name) continue

		try {
			return decodeURIComponent(part.slice(eq + 1).trim())
		} catch {
			return undefined
		}
	}

	return undefined
}

/** `Accept-Language` tags, highest q first; `q=0` entries are dropped. */
export function parseAcceptLanguage(header: string | null | undefined): string[] {
	return (
		(header ?? "")
			.split(",")
			.map((part, index) => {
				const [tag = "", ...params] = part.trim().split(";")
				const q = params.map((p) => /^\s*q=([\d.]+)\s*$/i.exec(p)?.[1]).find(Boolean)

				return { tag: tag.trim(), q: q === undefined ? 1 : Number(q), index }
			})
			.filter((entry) => entry.tag && entry.q > 0)
			// Sorts a fresh array; toSorted() is ES2023 and this targets ES2022.
			// oxlint-disable-next-line unicorn/no-array-sort
			.sort((a, b) => b.q - a.q || a.index - b.index)
			.map((entry) => entry.tag)
	)
}

/**
 * Server-side negotiation: the locale cookie written by `setLocale()` wins, then
 * `Accept-Language`. The response depends on both headers, so it **must** carry
 * `Vary: Cookie, Accept-Language`, otherwise a shared cache serves one visitor's
 * language to everyone.
 */
export function negotiateFromRequest(
	req: { headers: Headers },
	supported: readonly string[],
	fallback: string,
	cookieName: string = DEFAULT_STORAGE_KEY,
): string {
	return negotiate(
		[
			readCookie(req.headers.get("cookie"), cookieName),
			...parseAcceptLanguage(req.headers.get("accept-language")),
		],
		supported,
		fallback,
	)
}
