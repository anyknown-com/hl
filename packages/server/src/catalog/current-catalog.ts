import type { Catalog, Env } from "../types"
import { currentHead } from "./current-head"
import { loadSnapshot } from "./load-snapshot"

export async function currentCatalog(env: Env): Promise<Catalog> {
	const head = await currentHead(env)

	return { commit: head.commit, snapshot: await loadSnapshot(env, head) }
}
