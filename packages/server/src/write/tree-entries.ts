import type { Env } from "../types"
import { repoPath } from "./repo-path"
import type { TreeEntry } from "./types"

export function treeEntries(env: Env, changed: Map<string, string>, deleted: string[]): TreeEntry[] {
	const entry = (path: string) => ({ path: repoPath(env, path), mode: "100644", type: "blob" }) as const

	return [
		...[...changed].map(([path, content]) => ({ ...entry(path), content })),
		...deleted.map((path) => ({ ...entry(path), sha: null })),
	]
}
