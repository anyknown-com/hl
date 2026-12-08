import { buildProject } from "@anyknown/hl/core"
import type { Config, ModelClient } from "@anyknown/hl/core"
import { stalePaths } from "./stale-paths"
import { translateChange } from "./translate-change"
import { treeEntries } from "./tree-entries"
import type { Built, Project, Refused, Write } from "./types"

export async function translatedBuild(
	{ env, change, builtAt }: Write,
	config: Config,
	project: Project,
	edited: Map<string, string>,
	ask: ModelClient,
): Promise<Built | Refused> {
	const after = new Map([...project.files, ...edited])
	const keys = change.kind === "set" ? Object.keys(change.messages) : []
	const translation = await translateChange(config, after, keys, ask)

	if (translation.problems.length > 0) return { status: "problems", problems: translation.problems }

	const output = await buildProject({ config, files: new Map([...after, ...translation.files]), builtAt })

	if (output.problems.length > 0) return { status: "problems", problems: output.problems }

	const changed = new Map([...edited, ...translation.files, ...output.files])

	return {
		status: "built",
		entries: treeEntries(env, changed, stalePaths(project, output)),
		translated: translation.translated,
	}
}
