import type { Context } from "hono"
import { deleteCookie } from "hono/cookie"
import { SESSION_COOKIE } from "../constants"
import { deleteSession } from "../session"
import type { AppEnv } from "../types"

export async function logout(c: Context<AppEnv>): Promise<Response> {
	await deleteSession(c.env, c.var.sessionId)
	deleteCookie(c, SESSION_COOKIE, { prefix: "host" })

	return c.body(null, 204)
}
