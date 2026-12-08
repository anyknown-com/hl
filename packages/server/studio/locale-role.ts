import type { Catalog, Role } from "./types"

export function localeRole({ source, human }: Catalog, locale: string): Role {
	if (locale === source) return "source"

	return human.includes(locale) ? "written" : "translated"
}
