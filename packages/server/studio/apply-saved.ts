import { problemLocale } from "./problem-locale"
import type { Draft, Entry } from "./types"

export function applySaved(entries: Entry[], key: string, draft: Draft, locales: string[]): Entry[] {
	const saved = (locale: string | undefined) => locale !== undefined && Object.hasOwn(draft, locale)

	return entries.map((entry) =>
		entry.key !== key
			? entry
			: {
					...entry,
					messages: { ...entry.messages, ...draft },
					missing: entry.missing.filter((locale) => !saved(locale)),
					problems: entry.problems.filter((problem) => !saved(problemLocale(problem, locales))),
				},
	)
}
