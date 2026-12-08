import { SESSION_PREFIX } from "../constants"
import { sessionSchema } from "../schemas"
import type { Env, Session } from "../types"
import { unseal } from "./unseal"

export async function readSession(env: Env, id: string): Promise<Session | undefined> {
	const sealed = await env.OAUTH_KV.get(`${SESSION_PREFIX}${id}`, "arrayBuffer")

	if (sealed === null) return undefined

	const session = await unseal(env.TOKEN_KEY, id, sealed).catch(() => undefined)

	return sessionSchema.safeParse(session).data
}
