import type { Context } from "hono"
import { deleteCookie } from "hono/cookie"
import { LOGIN_COOKIE, LOGIN_PREFIX } from "../constants"
import { loginStateSchema } from "../schemas"
import type { AppEnv, LoginState } from "../types"

export async function takeStudioState(c: Context<AppEnv>): Promise<LoginState | undefined> {
	const state = c.req.query("state")
	const cookie = deleteCookie(c, LOGIN_COOKIE, { prefix: "host" })

	if (state === undefined || cookie !== state) return undefined

	const stored = await c.env.OAUTH_KV.get(`${LOGIN_PREFIX}${state}`, "json")

	await c.env.OAUTH_KV.delete(`${LOGIN_PREFIX}${state}`)

	return loginStateSchema.safeParse(stored).data
}
