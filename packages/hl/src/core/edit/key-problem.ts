import { problemAt } from "../check/problem-at"
import { FULL_KEY } from "../constants"
import type { Config, Problem } from "../types"

const KEY_ISSUE = "a key is <namespace>.<name> of letters, digits, _ and -, joined by / or ."

export function keyProblem(config: Config, locale: string, fullKey: string): Problem | undefined {
	if (!FULL_KEY.test(fullKey)) return { file: config.catalog, key: fullKey, issue: KEY_ISSUE }
	if (!config.locales.includes(locale)) return problemAt(config.catalog, locale, fullKey, "unknown locale")

	return undefined
}
