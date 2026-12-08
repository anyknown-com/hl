const numberFormats = new Map<string, Intl.NumberFormat>()

export function formatNumber(locale: string, value: number): string {
	const numberFormat = numberFormats.get(locale) ?? new Intl.NumberFormat(locale)

	numberFormats.set(locale, numberFormat)

	return numberFormat.format(value)
}
