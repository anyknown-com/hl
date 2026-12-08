const names = new Intl.DisplayNames(["en"], { type: "language", fallback: "code" })

export function localeName(locale: string): string {
	return names.of(locale) ?? locale
}
