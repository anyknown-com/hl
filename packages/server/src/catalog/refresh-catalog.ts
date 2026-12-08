import { appToken } from "../github"
import type { Catalog, Env, Pointer } from "../types"
import { loadSnapshot } from "./load-snapshot"
import { pointerKey } from "./pointer-key"
import { resolveHead } from "./resolve-head"

export async function refreshCatalog(env: Env): Promise<Catalog> {
	const head = await resolveHead(env, await appToken(env))
	const snapshot = await loadSnapshot(env, head)
	const pointer: Pointer = { head, checkedAt: Date.now() }

	await env.STUDIO_BUCKET.put(pointerKey(env), JSON.stringify(pointer))

	return { commit: head.commit, snapshot }
}
