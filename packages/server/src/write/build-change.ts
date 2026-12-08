import { standInClient } from "@anyknown/hl/core"
import { claudeClient } from "./claude-client"
import { editFiles } from "./edit-files"
import { editProblems } from "./edit-problems"
import { translatedBuild } from "./translated-build"
import { translates } from "./translates"
import type { Base, Built, ChangeWrite, Limited, Project, Refused } from "./types"

export async function buildChange(
	write: ChangeWrite,
	{ config }: Base,
	project: Project,
): Promise<Built | Refused | Limited> {
	const before = project.files
	const edit = editFiles(config, before, write.change)
	const after = new Map([...before, ...edit.files])
	const problems = edit.problems.length > 0 ? edit.problems : editProblems(config, before, after)

	if (problems.length > 0) return { status: "problems", problems }
	if (edit.files.size === 0) return { status: "built", entries: [], translated: {} }

	const rehearsal = await translatedBuild(
		{ ...write, onStep: undefined },
		config,
		project,
		edit.files,
		standInClient,
	)

	if (rehearsal.status === "problems") return rehearsal

	const needed = Object.values(rehearsal.translated).reduce((sum, count) => sum + count, 0)

	if (needed === 0) return rehearsal
	if (!translates(write.env)) return translatedBuild(write, config, project, edit.files, undefined)

	const limited = write.quota.reserve(needed)

	if (limited !== undefined) return limited

	const locales = Object.keys(rehearsal.translated).length

	write.onStep?.({
		step: "translating",
		locales,
		messages: needed,
		job: write.job.start(rehearsal.translated),
	})

	return translatedBuild(write, config, project, edit.files, claudeClient(write))
}
