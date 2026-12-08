import { checkCatalog } from "../check/check-catalog"
import type { Project } from "../types"
import { loadConfig } from "./load-config"
import { readCatalog } from "./read-catalog"

export function checkedProject(configFile: string): Project | undefined {
	const config = loadConfig(configFile)
	const catalog = readCatalog(config)
	const problems = checkCatalog(config, catalog)

	if (problems.length === 0) return { config, catalog }

	process.stdout.write(`${problems.join("\n")}\n`)
	process.exitCode = 1

	return undefined
}
