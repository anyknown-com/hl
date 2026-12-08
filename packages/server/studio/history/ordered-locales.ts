export function orderedLocales(messages: Record<string, unknown>, locales: string[]): string[] {
	const known = locales.filter((locale) => locale in messages)
	const others = Object.keys(messages).filter((locale) => !locales.includes(locale))

	return [...known, ...others.toSorted()]
}
