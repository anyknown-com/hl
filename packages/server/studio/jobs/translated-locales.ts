import type { Catalog } from "../types"

export function translatedLocales({ source, human, locales }: Catalog): string[] {
	return locales.filter((locale) => locale !== source && !human.includes(locale))
}
