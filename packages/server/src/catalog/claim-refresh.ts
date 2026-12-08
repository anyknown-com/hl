import type { Env, Pointer } from "../types"
import { pointerKey } from "./pointer-key"

export async function claimRefresh(env: Env, stored: R2Object, pointer: Pointer): Promise<boolean> {
	const claimed: Pointer = { ...pointer, checkedAt: Date.now() }
	const onlyIf = { etagMatches: stored.etag }

	return (await env.STUDIO_BUCKET.put(pointerKey(env), JSON.stringify(claimed), { onlyIf })) !== null
}
