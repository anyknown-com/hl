import { githubApi, readJson } from "../github"
import { treeSchema } from "../github/schemas"
import type { Env } from "../types"

export async function readTree(
	env: Env,
	token: string,
	tree: string,
): Promise<{ path: string; sha: string }[]> {
	const response = await githubApi(token, `/repos/${env.REPO}/git/trees/${tree}?recursive=1`)
	const { tree: entries, truncated } = await readJson(response, treeSchema)

	if (truncated)
		throw new Error(`GitHub listed only part of the tree ${tree}; hl does not act on a partial tree`)

	return entries.filter((entry) => entry.type === "blob")
}
