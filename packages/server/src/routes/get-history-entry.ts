import type { Context } from "hono"
import { readCommitEntry } from "../history"
import { FULL_SHA } from "../history/constants"
import type { AppEnv } from "../types"

export async function getHistoryEntry(c: Context<AppEnv>): Promise<Response> {
	const sha = c.req.param("sha") ?? ""

	if (!FULL_SHA.test(sha)) return c.json({ error: "Give a full commit sha of 40 hex digits." }, 400)

	const entry = await readCommitEntry(c.env, sha)

	return entry === undefined ? c.json({ error: "No such commit." }, 404) : c.json(entry)
}
