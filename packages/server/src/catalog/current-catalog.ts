import { HEAD_MAX_AGE_MS } from "../constants"
import type { Catalog, Env, Pointer } from "../types"
import { claimRefresh } from "./claim-refresh"
import { loadSnapshot } from "./load-snapshot"
import { pointerKey } from "./pointer-key"
import { refreshCatalog } from "./refresh-catalog"

export async function currentCatalog(env: Env): Promise<Catalog> {
	const stored = await env.STUDIO_BUCKET.get(pointerKey(env))

	if (stored === null) return refreshCatalog(env)

	const pointer = await stored.json<Pointer>()
	const stale = Date.now() - pointer.checkedAt > HEAD_MAX_AGE_MS

	if (stale && (await claimRefresh(env, stored, pointer))) return refreshCatalog(env)

	return { commit: pointer.head.commit, snapshot: await loadSnapshot(env, pointer.head) }
}
