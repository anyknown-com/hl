import { joinPath } from "@anyknown/hl/core"
import type { Env } from "../types"
import { readTrees } from "./read-trees"
import type { ChangedFile, TreeEntry, Walk } from "./types"

const side = (entry: TreeEntry | undefined, type: string) => (entry?.type === type ? entry.oid : undefined)

export async function changedFiles(
	env: Env,
	token: string,
	roots: [string | null, string | null][],
): Promise<ChangedFile[][]> {
	const files: ChangedFile[][] = roots.map(() => [])

	let walks: Walk[] = roots
		.map(([before, after], pair) => ({ pair, path: "", before, after }))
		.filter(({ before, after }) => before !== after)

	while (walks.length > 0) {
		// oxlint-disable-next-line no-await-in-loop
		const entries = await readTrees(
			env,
			token,
			walks.flatMap(({ before, after }) => [before, after]),
		)

		walks = walks.flatMap(({ pair, path, before, after }) => {
			const [old, now] = [entries(before), entries(after)]

			return [...new Set([...old.keys(), ...now.keys()])].flatMap((name) => {
				const [a, b] = [old.get(name), now.get(name)]
				const [blobA, blobB] = [side(a, "blob"), side(b, "blob")]
				const [treeA, treeB] = [side(a, "tree") ?? null, side(b, "tree") ?? null]
				const at = joinPath(path, name)

				if (blobA !== blobB) files[pair].push({ path: at, before: blobA, after: blobB })

				return treeA === treeB ? [] : [{ pair, path: at, before: treeA, after: treeB }]
			})
		})
	}

	return files
}
