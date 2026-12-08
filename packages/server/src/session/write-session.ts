import { SESSION_PREFIX, SESSION_TTL_SECONDS } from "../constants"
import type { Env, Session } from "../types"
import { seal } from "./seal"

export async function writeSession(env: Env, id: string, session: Session): Promise<void> {
	const sealed = await seal(env.TOKEN_KEY, id, session)

	await env.OAUTH_KV.put(`${SESSION_PREFIX}${id}`, sealed, { expirationTtl: SESSION_TTL_SECONDS })
}
