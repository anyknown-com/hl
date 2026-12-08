import { checkProject } from "../../core/check/check-project"
import { loadConfig } from "../project/load-config"
import { readProject } from "../project/read-project"
import { reportProblems } from "../project/report-problems"
import type { CliOptions } from "../types"

export function check(options: CliOptions): void {
	const { root, config } = loadConfig(options.config)

	reportProblems(root, checkProject({ config, files: readProject(root, config) }))
}
