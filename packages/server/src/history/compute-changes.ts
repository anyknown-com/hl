import type { Env } from "../types"
import { catalogFile } from "./catalog-file"
import { changedFiles } from "./changed-files"
import { MAX_FILES } from "./constants"
import { keyChanges } from "./key-changes"
import { readBlobTexts } from "./read-blob-texts"
import type { Computed, Listed } from "./types"

export async function computeChanges(env: Env, token: string, commits: Listed[]): Promise<Computed[]> {
	const changed = await changedFiles(
		env,
		token,
		commits.map(({ parent, catalog }) => [parent, catalog]),
	)

	const files = changed.map((list) => list.filter(({ path }) => catalogFile(path) !== undefined))
	const read = files.map((list) => (list.length > MAX_FILES ? [] : list))

	const textOf = await readBlobTexts(
		env,
		token,
		read.flat().flatMap(({ before, after }) => [before, after]),
	)

	return files.map((list, index) =>
		list.length > MAX_FILES
			? { changes: [], skipped: list.length }
			: {
					changes: keyChanges(
						read[index].map(({ path, before, after }) => ({
							path,
							before: textOf(before),
							after: textOf(after),
						})),
					),
				},
	)
}
