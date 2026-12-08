import type { Context } from "hono"
import { currentCatalog, findEntry } from "../catalog"
import type { AppEnv } from "../types"

export async function getEntry(c: Context<AppEnv>): Promise<Response> {
	const { commit, snapshot } = await currentCatalog(c.env)
	const entry = findEntry(snapshot, c.req.param("key") ?? "")

	if (entry === undefined) return c.json({ error: "No such key." }, 404)

	return c.json({ commit, locales: snapshot.locales, entry })
}
