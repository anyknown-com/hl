import type { Context } from "hono"
import type { AppEnv } from "../types"

export async function listJobs(c: Context<AppEnv>): Promise<Response> {
	return c.json({ jobs: await c.env.REPO_WRITER.getByName(c.env.REPO).jobs() })
}
