import { HEAD_MAX_AGE_MS } from "../constants"
import type { Catalog, Env, Pointer } from "../types"
import { loadSnapshot } from "./load-snapshot"
import { pointerKey } from "./pointer-key"
import { refreshCatalog } from "./refresh-catalog"

export async function currentCatalog(env: Env): Promise<Catalog> {
	const stored = await env.STUDIO_BUCKET.get(pointerKey(env))
	const pointer = stored === null ? undefined : await stored.json<Pointer>()

	if (pointer === undefined || Date.now() - pointer.checkedAt > HEAD_MAX_AGE_MS) return refreshCatalog(env)

	return { commit: pointer.head.commit, snapshot: await loadSnapshot(env, pointer.head) }
}
