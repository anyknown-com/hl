import { readCookie } from "./negotiate"

// Every access is guarded: no window during SSR, and Safari private mode / blocked
// third-party storage throw on touch. Losing the cache only costs a refetch.

function storage(): Storage | undefined {
	try {
		return globalThis.localStorage ?? undefined
	} catch {
		return undefined
	}
}

export function getItem(key: string): string | undefined {
	try {
		return storage()?.getItem(key) ?? undefined
	} catch {
		return undefined
	}
}

export function setItem(key: string, value: string): void {
	try {
		storage()?.setItem(key, value)
	} catch {
		// Quota or private mode: the value just isn't remembered.
	}
}

export function removeItem(key: string): void {
	try {
		storage()?.removeItem(key)
	} catch {
		// Private mode: nothing was remembered to begin with.
	}
}

export function getJson<T>(key: string): T | undefined {
	const raw = getItem(key)

	if (!raw) return undefined

	try {
		return JSON.parse(raw) as T
	} catch {
		return undefined
	}
}

export function getCookie(name: string): string | undefined {
	try {
		return typeof document === "undefined" ? undefined : readCookie(document.cookie, name)
	} catch {
		return undefined
	}
}

/** One year, whole site, so `negotiateFromRequest` sees it on every page. */
export function setCookie(name: string, value: string): void {
	try {
		if (typeof document === "undefined") return

		document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`
	} catch {
		// Cookies disabled: localStorage still remembers the choice in this browser.
	}
}

export function clearCookie(name: string): void {
	try {
		if (typeof document === "undefined") return

		document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`
	} catch {
		// Cookies disabled: there was nothing to clear.
	}
}

export function navigatorLanguages(): readonly string[] {
	const nav = globalThis.navigator

	if (!nav) return []

	return nav.languages?.length ? nav.languages : nav.language ? [nav.language] : []
}
