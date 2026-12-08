import { accessorChanges, checkProject } from "@anyknown/hl/core"
import type { Config, Files, Problem } from "@anyknown/hl/core"

export function editProblems(config: Config, before: Files, after: Files): Problem[] {
	const human = { ...config, locales: config.human }

	return [...checkProject({ config: human, files: after }), ...accessorChanges(config, before, after)]
}
