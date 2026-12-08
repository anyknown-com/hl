import { buildProject } from "@anyknown/hl/core"
import type { Config } from "@anyknown/hl/core"
import { stalePaths } from "./stale-paths"
import { treeEntries } from "./tree-entries"
import type { Built, Project, Refused, Translated, Write } from "./types"

export async function projectBuild(
	write: Write,
	config: Config,
	project: Project,
	changed: Map<string, string>,
	translated: Translated,
): Promise<Built | Refused> {
	write.onStep?.({ step: "building" })

	const files = new Map([...project.files, ...changed])
	const output = await buildProject({ config, files, builtAt: write.builtAt })

	if (output.problems.length > 0) return { status: "problems", problems: output.problems }

	return {
		status: "built",
		entries: treeEntries(write.env, new Map([...changed, ...output.files]), stalePaths(project, output)),
		translated,
	}
}
