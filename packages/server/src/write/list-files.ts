import { joinPath } from "@anyknown/hl/core"
import { readTree } from "../catalog/read-tree"
import type { Env } from "../types"
import type { Base } from "./types"

export async function listFiles(
	env: Env,
	token: string,
	{ owned }: Base,
	dir: string,
	keep: (name: string) => boolean = () => true,
): Promise<{ path: string; sha: string }[]> {
	const oid = owned.get(dir)
	const entries = oid === undefined ? [] : await readTree(env, token, oid)

	return entries.filter(({ path }) => keep(path)).map(({ path, sha }) => ({ path: joinPath(dir, path), sha }))
}
