import { problemAt } from "../check/problem-at"
import type { Config, Problem } from "../types"
import { keyProblem } from "./key-problem"

export function setProblem(config: Config, locale: string, fullKey: string): Problem | undefined {
	const problem = keyProblem(config, locale, fullKey)

	if (problem !== undefined || config.human.includes(locale)) return problem

	return problemAt(config.catalog, locale, fullKey, "hl translates this locale; set a human-written one")
}
