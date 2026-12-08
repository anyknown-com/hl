import { catalogFile } from "./catalog-file"
import { changedFiles } from "./changed-files"
import { MAX_FILES } from "./constants"
import { keyChanges } from "./key-changes"
import { readBlobTexts } from "./read-blob-texts"
import type { Run } from "./run"
import type { Computed, Listed } from "./types"

export async function computeChanges(run: Run, { parent, catalog }: Listed): Promise<Computed> {
	const [changed] = await changedFiles(run, [[parent, catalog]])
	const files = changed.filter(({ path }) => catalogFile(path) !== undefined)

	if (files.length > MAX_FILES) return { changes: [], tooLarge: true }

	const textOf = await readBlobTexts(
		run,
		files.flatMap(({ before, after }) => [before, after]),
	)

	return {
		changes: keyChanges(
			files.map(({ path, before, after }) => ({ path, before: textOf(before), after: textOf(after) })),
		),
	}
}
