import type { Catalog, Filter } from "./types"

export function tableColumns({ source, locales }: Catalog, { locale }: Filter): string[] {
	if (locale === undefined) return locales

	return locales.filter((column) => column === source || column === locale)
}
