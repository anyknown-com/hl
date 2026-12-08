import { namespaceOf } from "./namespace-of"
import { pickLocales } from "./pick-locales"
import { studioFilterSchema } from "./schemas"
import type { Catalog, Filter } from "./types"

export function readFilter(
	search: string,
	{ locales, entries }: Catalog,
	remembered: string[] | undefined,
): Filter {
	const parsed = studioFilterSchema.safeParse(Object.fromEntries(new URLSearchParams(search)))
	const { namespace, locales: picked, ...filter } = parsed.success ? parsed.data : {}
	const known = (name: string | undefined) => entries.some(({ key }) => namespaceOf(key) === name)

	return {
		...filter,
		namespace: known(namespace) ? namespace : undefined,
		locales: pickLocales(locales, picked ?? remembered),
	}
}
