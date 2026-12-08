import type { Context } from "hono"
import { setCookie } from "hono/cookie"
import { SESSION_COOKIE, SESSION_TTL_SECONDS, STUDIO_PATH } from "../constants"
import { writeSession } from "../session"
import type { AppEnv, Grant, Tokens } from "../types"

export async function finishStudioLogin(c: Context<AppEnv>, grant: Grant, tokens: Tokens): Promise<Response> {
	const id = crypto.randomUUID()

	await writeSession(c.env, id, { ...grant, tokens, checkedAt: Date.now() })
	setCookie(c, SESSION_COOKIE, id, {
		prefix: "host",
		httpOnly: true,
		sameSite: "Lax",
		maxAge: SESSION_TTL_SECONDS,
	})

	return c.redirect(STUDIO_PATH)
}
