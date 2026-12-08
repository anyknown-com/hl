import { META_DIR } from "../constants"
import type { Config, Messages, Problem } from "../types"
import { problemAt } from "./problem-at"
import { takesArguments } from "./takes-arguments"

export function mapProblems(config: Config, source: Messages, prefix: string): Problem[] {
	const entries = [...source].filter(([key]) => key.startsWith(`${prefix}/`))

	if (entries.length === 0) return [problemAt(config.catalog, META_DIR, prefix, "map prefix matches no key")]

	return entries
		.filter(([, message]) => takesArguments(message))
		.map(([key]) => problemAt(config.catalog, config.source, key, "a map entry cannot take arguments"))
}
