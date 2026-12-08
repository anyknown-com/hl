import { createMiddleware } from "hono/factory"
import type { AppEnv } from "../types"

export const writeGuard = createMiddleware<AppEnv>(async (c, next) => {
	const origin = c.req.header("origin")
	const type = c.req.header("content-type")?.split(";")[0].trim().toLowerCase()

	if (c.req.method === "GET" || c.req.method === "HEAD") return next()
	if (origin !== c.env.ORIGIN) return c.json({ error: "A write must come from this site." }, 403)
	if (type !== "application/json") return c.json({ error: "A write needs a JSON body." }, 415)

	return next()
})
