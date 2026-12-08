import type { Context } from "hono"
import type { AppEnv } from "../types"
import type { WriteResult } from "../write"

export function writeResponse(c: Context<AppEnv>, result: WriteResult): Response {
	if (result.status === "problems") return c.json({ problems: result.problems }, 422)
	if (result.status === "conflict") return c.json({ error: "conflict" }, 409)
	if (result.status === "limited") return c.json({ error: result.error }, 429)
	if (result.status === "forbidden") return c.json({ error: "You cannot push to this repo." }, 403)

	const { commit, url, translated } = result

	return c.json({ commit, url, translated })
}
