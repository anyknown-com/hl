import { buildProject } from "@anyknown/hl/core"
import { editFiles } from "./edit-files"
import { editProblems } from "./edit-problems"
import { stalePaths } from "./stale-paths"
import { translateChange } from "./translate-change"
import { treeEntries } from "./tree-entries"
import type { Base, Built, Project, Refused, Write } from "./types"

export async function buildChange(
	{ env, change, builtAt }: Write,
	{ config }: Base,
	project: Project,
): Promise<Built | Refused> {
	const before = project.files
	const edit = editFiles(config, before, change)
	const after = new Map([...before, ...edit.files])
	const problems = edit.problems.length > 0 ? edit.problems : editProblems(config, before, after)

	if (problems.length > 0) return { status: "problems", problems }
	if (edit.files.size === 0) return { status: "built", entries: [], translated: {} }

	const keys = change.kind === "set" ? Object.keys(change.messages) : []
	const translation = await translateChange(env, config, after, keys)

	if (translation.problems.length > 0) return { status: "problems", problems: translation.problems }

	const output = await buildProject({ config, files: new Map([...after, ...translation.files]), builtAt })

	if (output.problems.length > 0) return { status: "problems", problems: output.problems }

	const changed = new Map([...edit.files, ...translation.files, ...output.files])

	return {
		status: "built",
		entries: treeEntries(env, changed, stalePaths(project, output)),
		translated: translation.translated,
	}
}
