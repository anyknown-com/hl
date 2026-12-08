import type { Context } from "hono"
import { HistoryLimited } from "../history"
import type { AppEnv } from "../types"

export function limitedHistory(c: Context<AppEnv>): (error: unknown) => Response {
	return (error) => {
		if (error instanceof HistoryLimited) return c.json({ error: error.message }, 429, { "retry-after": "60" })

		throw error
	}
}
