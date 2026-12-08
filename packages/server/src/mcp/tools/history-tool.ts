import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import { HistoryLimited, readCursor, readHistory } from "../../history"
import type { Env } from "../../types"
import type { historyInputSchema } from "../schemas"
import { toolResult } from "../tool-result"

export async function historyTool(
	env: Env,
	reader: string,
	{ limit, cursor, ...filter }: z.output<typeof historyInputSchema>,
): Promise<CallToolResult> {
	const query = { filter, first: limit }
	const at = cursor === undefined ? undefined : await readCursor(env, query, cursor)

	if (cursor !== undefined && at === undefined)
		return toolResult(
			{ error: "This cursor is not from history with this key, locale and limit. Leave it out." },
			true,
		)

	const page = await readHistory(env, reader, query, at).catch((error: unknown) => {
		if (error instanceof HistoryLimited) return error

		throw error
	})

	if (page instanceof HistoryLimited) return toolResult({ error: page.message }, true)

	const entries = page.entries.map(({ sha, date, author, message, published, tooLarge, changes }) => ({
		commit: sha,
		date,
		published,
		tooLarge,
		fromRepository: { author: author.login ?? author.name, message: message.split("\n", 1)[0], changes },
	}))

	return toolResult({ entries, cursor: page.cursor, remaining: page.remaining })
}
