import type { Filter } from "./types"

export function filterUrl({ text, namespace, locale, ...flags }: Filter): string {
	const params = new URLSearchParams()

	if (text !== undefined && text !== "") params.set("text", text)
	if (namespace !== undefined) params.set("namespace", namespace)
	if (locale !== undefined) params.set("locale", locale)

	for (const [flag, on] of Object.entries(flags)) if (on === true) params.set(flag, "true")

	return `${location.pathname}${params.size === 0 ? "" : `?${params}`}`
}
