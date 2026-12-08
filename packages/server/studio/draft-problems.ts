import { messageProblem } from "@anyknown/hl/core"
import type { Catalog, Draft, Entry } from "./types"

export function draftProblems(
	{ source, human }: Catalog,
	entry: Entry,
	draft: Draft,
): Record<string, string> {
	const text = (locale: string) => draft[locale] ?? entry.messages[locale]
	const sourceText = text(source)

	const problems = human.flatMap((locale) => {
		const message = text(locale)
		const reference = locale === source ? message : sourceText
		const problem = message === undefined ? undefined : messageProblem(message, reference)

		return problem === undefined ? [] : [[locale, problem] as const]
	})

	return Object.fromEntries(problems)
}
