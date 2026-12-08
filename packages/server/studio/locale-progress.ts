import type { Entry, Progress } from "./types"

export function localeProgress(entries: Entry[], locales: string[]): Record<string, Progress> {
	const progress: Record<string, Progress> = Object.fromEntries(
		locales.map((locale) => [locale, { missing: 0, stale: 0 }]),
	)

	for (const { missing, stale } of entries) {
		for (const locale of missing) progress[locale].missing++
		for (const locale of stale) progress[locale].stale++
	}

	return progress
}
