import type { Context } from "hono"
import { z } from "zod"
import { HISTORY_PAGE, historyQuerySchema, readCursor, readHistory } from "../history"
import type { AppEnv } from "../types"
import { limitedHistory } from "./limited-history"

export async function listHistory(c: Context<AppEnv>): Promise<Response> {
	const parsed = historyQuerySchema.safeParse(c.req.query())

	if (!parsed.success) return c.json({ error: z.prettifyError(parsed.error) }, 400)

	const { cursor, ...filter } = parsed.data
	const query = { filter, first: HISTORY_PAGE }
	const at = cursor === undefined ? undefined : await readCursor(c.env, query, cursor)

	if (cursor !== undefined && at === undefined)
		return c.json({ error: "This cursor is not from this history and filter." }, 400)

	return readHistory(c.env, String(c.get("session").id), query, at).then(
		(page) => c.json(page),
		limitedHistory(c),
	)
}
