import { problemLocale } from "./problem-locale"
import type { Entry, Problem } from "./types"

export function shownProblems({ problems }: Entry, all: string[], shown: string[]): Problem[] {
	return problems.filter((problem) => {
		const locale = problemLocale(problem, all)

		return locale === undefined || shown.includes(locale)
	})
}
