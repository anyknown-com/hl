import { namespaceOf } from "./namespace-of"
import { studioFilterSchema } from "./schemas"
import type { Catalog, Filter } from "./types"

export function readFilter(search: string, { locales, entries }: Catalog): Filter {
	const parsed = studioFilterSchema.safeParse(Object.fromEntries(new URLSearchParams(search)))
	const { locale, namespace, ...filter } = parsed.success ? parsed.data : {}
	const known = (name: string | undefined) => entries.some(({ key }) => namespaceOf(key) === name)

	return {
		...filter,
		locale: locales.includes(locale ?? "") ? locale : undefined,
		namespace: known(namespace) ? namespace : undefined,
	}
}
