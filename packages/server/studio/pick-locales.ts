export function pickLocales(all: string[], picked: string[] | undefined): string[] | undefined {
	const locales = all.filter((locale) => picked?.includes(locale))

	return locales.length === 0 || locales.length === all.length ? undefined : locales
}
