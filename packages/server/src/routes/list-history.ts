import type { Context } from "hono"
import { z } from "zod"
import { HISTORY_PAGE, historyQuerySchema, readHistory } from "../history"
import type { AppEnv } from "../types"

export async function listHistory(c: Context<AppEnv>): Promise<Response> {
	const query = historyQuerySchema.safeParse(c.req.query())

	if (!query.success) return c.json({ error: z.prettifyError(query.error) }, 400)

	const { cursor, ...filter } = query.data

	return c.json(await readHistory(c.env, filter, HISTORY_PAGE, cursor))
}
