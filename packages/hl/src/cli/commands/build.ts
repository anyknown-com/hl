import { join } from "node:path"
import { buildProject } from "../../core/build/build-project"
import { catalogBuiltAt } from "../build/catalog-built-at"
import { loadConfig } from "../project/load-config"
import { readProject } from "../project/read-project"
import { reportProblems } from "../project/report-problems"
import { writeFiles } from "../project/write-files"
import type { CliOptions } from "../types"

export async function build(options: CliOptions): Promise<void> {
	const { root, config } = loadConfig(options.config)
	const builtAt = options.builtAt ?? catalogBuiltAt(join(root, config.catalog))
	const { files, owned, problems } = await buildProject({ config, files: readProject(root, config), builtAt })

	reportProblems(root, problems)
	writeFiles(root, files, owned)
}
