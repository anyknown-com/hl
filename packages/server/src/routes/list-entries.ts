import type { Context } from "hono"
import { z } from "zod"
import { currentCatalog, searchEntries } from "../catalog"
import { filterSchema } from "../schemas"
import type { AppEnv } from "../types"

export async function listEntries(c: Context<AppEnv>): Promise<Response> {
	const filter = filterSchema.safeParse(c.req.query())

	if (!filter.success) return c.json({ error: z.prettifyError(filter.error) }, 400)

	const { commit, snapshot } = await currentCatalog(c.env)

	return c.json({ commit, ...snapshot, entries: searchEntries(snapshot, filter.data) })
}
