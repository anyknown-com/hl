import type { Context } from "hono"
import { readCommitEntry } from "../history"
import { FULL_SHA } from "../history/constants"
import type { AppEnv } from "../types"
import { limitedHistory } from "./limited-history"

export async function getHistoryEntry(c: Context<AppEnv>): Promise<Response> {
	const sha = c.req.param("sha") ?? ""

	if (!FULL_SHA.test(sha)) return c.json({ error: "Give a full commit sha of 40 hex digits." }, 400)

	const answer = (entry: Awaited<ReturnType<typeof readCommitEntry>>) =>
		entry === undefined ? c.json({ error: "No such commit." }, 404) : c.json(entry)

	return readCommitEntry(c.env, String(c.get("session").id), sha).then(answer, limitedHistory(c))
}
