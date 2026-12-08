import { problemLocale } from "./problem-locale"
import type { Entry } from "./types"

export function localeProblems({ problems }: Entry, locale: string, locales: string[]): string[] {
	return problems.filter((problem) => problemLocale(problem, locales) === locale).map(({ issue }) => issue)
}
