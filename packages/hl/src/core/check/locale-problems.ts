import type { Catalog, Config, Problem } from "../types"
import { messageProblem } from "./message-problem"
import { problemAt } from "./problem-at"

export function localeProblems(config: Config, catalog: Catalog, locale: string): Problem[] {
	const source = catalog.messages.get(config.source)!
	const messages = catalog.messages.get(locale)!
	const missing = [...source.keys()].filter((key) => !messages.has(key))
	const at = (key: string, problem: string) => problemAt(config.catalog, locale, key, problem)

	return [
		...missing.map((key) => at(key, "missing")),
		...[...messages].flatMap(([key, message]) => {
			const problem = messageProblem(message, source.get(key))

			return problem === undefined ? [] : [at(key, problem)]
		}),
	]
}
