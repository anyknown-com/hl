import type { Context } from "hono"
import type { AppEnv } from "../types"

export function me(c: Context<AppEnv>): Response {
	const { login, access } = c.var.session

	return c.json({ login, access })
}
