import { problemAt } from "../check/problem-at"
import type { Config, Problem } from "../types"

export function keyProblem(config: Config, locale: string, fullKey: string): Problem | undefined {
	const dot = fullKey.indexOf(".")
	const namespaced = dot > 0 && dot < fullKey.length - 1 && !fullKey.slice(0, dot).split("/").includes("")

	if (!namespaced) return { file: config.catalog, key: fullKey, issue: "a key is <namespace>.<name>" }
	if (!config.locales.includes(locale)) return problemAt(config.catalog, locale, fullKey, "unknown locale")

	return undefined
}
