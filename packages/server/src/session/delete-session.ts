import { SESSION_PREFIX } from "../constants"
import type { Env } from "../types"

export function deleteSession(env: Env, id: string): Promise<void> {
	return env.OAUTH_KV.delete(`${SESSION_PREFIX}${id}`)
}
