const pluralRules = new Map<string, Intl.PluralRules>()

export function pluralCategory(locale: string, value: number): string {
	const rules = pluralRules.get(locale) ?? new Intl.PluralRules(locale)

	pluralRules.set(locale, rules)

	return rules.select(value)
}
