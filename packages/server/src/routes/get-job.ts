import type { Context } from "hono"
import type { AppEnv } from "../types"

export async function getJob(c: Context<AppEnv>): Promise<Response> {
	const found = await c.env.REPO_WRITER.getByName(c.env.REPO).job(c.req.param("id")!)

	return found === undefined ? c.json({ error: "There is no such job." }, 404) : c.json(found)
}
