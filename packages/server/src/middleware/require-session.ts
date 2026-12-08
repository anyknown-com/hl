import { deleteCookie, getCookie } from "hono/cookie"
import { createMiddleware } from "hono/factory"
import { SESSION_COOKIE, STUDIO_PATH } from "../constants"
import { unanswered } from "../github"
import { currentSession } from "../session"
import type { AppEnv } from "../types"

export const requireSession = createMiddleware<AppEnv>(async (c, next) => {
	const id = getCookie(c, SESSION_COOKIE, "host")
	const session = id === undefined ? undefined : await currentSession(c.env, id).catch(unanswered)

	if (session === "retry") return c.text("GitHub did not answer. Try again in a minute.", 503)

	if (id === undefined || session === undefined) {
		deleteCookie(c, SESSION_COOKIE, { prefix: "host" })

		return c.req.path.startsWith("/api/")
			? c.json({ error: "Log in first." }, 401)
			: c.redirect(`${STUDIO_PATH}/login`)
	}

	c.set("session", session)
	c.set("sessionId", id)

	await next()
})
