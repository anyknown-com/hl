import type { Context } from "hono"
import type { AppEnv } from "../types"

export function setMessages(c: Context<AppEnv>): Response {
	return c.json({ error: "Writes are not built yet." }, 501)
}
