import { joinPath } from "../path/join-path"
import { pathUnder } from "../path/path-under"
import type { Config, Problem } from "../types"

export function problemKey(config: Config, problem: Problem): string | undefined {
	const path = pathUnder(joinPath(config.catalog), problem.file)

	if (path === undefined) return undefined

	return `${path.slice(path.indexOf("/") + 1, -".json".length)}.${problem.key}`
}
