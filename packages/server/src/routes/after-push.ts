import { refreshCatalog } from "../catalog"
import type { Env } from "../types"

export async function afterPush(env: Env): Promise<void> {
	const { commit } = await refreshCatalog(env)

	await env.HISTORY_WARMER.getByName(env.REPO).pushed(commit)
}
