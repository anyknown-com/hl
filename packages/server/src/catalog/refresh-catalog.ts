import { appToken } from "../github"
import type { Env, Head, Pointer } from "../types"
import { loadSnapshot } from "./load-snapshot"
import { pointerKey } from "./pointer-key"
import { resolveHead } from "./resolve-head"

export async function refreshCatalog(env: Env): Promise<Head> {
	const head = await resolveHead(env, await appToken(env))

	await loadSnapshot(env, head)

	const pointer: Pointer = { head, checkedAt: Date.now() }

	await env.STUDIO_BUCKET.put(pointerKey(env), JSON.stringify(pointer))

	return head
}
