import type { Config, ModelClient } from "@anyknown/hl/core"
import { projectBuild } from "./project-build"
import { translateChange } from "./translate-change"
import type { Built, ChangeWrite, Project, Refused } from "./types"

export async function translatedBuild(
	write: ChangeWrite,
	config: Config,
	project: Project,
	edited: Map<string, string>,
	ask: ModelClient | undefined,
): Promise<Built | Refused> {
	const after = new Map([...project.files, ...edited])
	const keys = write.change.kind === "set" ? Object.keys(write.change.messages) : []
	const translation = await translateChange(config, after, keys, ask)

	if (translation.problems.length > 0) return { status: "problems", problems: translation.problems }

	const changed = new Map([...edited, ...translation.files])

	return projectBuild(write, config, project, changed, translation.translated)
}
