import type { Applied, BatchResult } from "@anyknown/hl/core"
import { applyTranslations } from "@anyknown/hl/core"
import { projectBuild } from "../write/project-build"
import type { Base, Built, Project, Refused, Write } from "../write/types"

export async function appliedBuild(
	write: Write,
	{ config }: Base,
	project: Project,
	results: BatchResult[],
	onApplied: (applied: Applied) => void,
): Promise<Built | Refused> {
	const applied = await applyTranslations({ config, files: project.files, results })

	onApplied(applied)

	if (applied.files.size === 0) return { status: "built", entries: [], translated: {} }

	return projectBuild(write, config, project, applied.files, applied.translated)
}
