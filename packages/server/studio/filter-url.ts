import type { Filter } from "./types"

export function filterUrl({ text, namespace, locales, ...flags }: Filter, path = location.pathname): string {
	const params = new URLSearchParams()

	if (text !== undefined && text !== "") params.set("text", text)
	if (namespace !== undefined) params.set("namespace", namespace)
	if (locales !== undefined) params.set("locales", locales.join(","))

	for (const [flag, on] of Object.entries(flags)) if (on === true) params.set(flag, "true")

	const query = String(params).replaceAll("%2C", ",")

	return `${path}${query === "" ? "" : `?${query}`}`
}
