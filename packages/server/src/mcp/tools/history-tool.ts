import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import { cursorSchema, readHistory } from "../../history"
import type { Env } from "../../types"
import type { historyInputSchema } from "../schemas"
import { toolResult } from "../tool-result"

export async function historyTool(
	env: Env,
	{ limit, cursor, ...filter }: z.output<typeof historyInputSchema>,
): Promise<CallToolResult> {
	const after = cursorSchema.optional().safeParse(cursor)

	if (!after.success) return toolResult({ error: "This cursor is not from history. Leave it out." }, true)

	const page = await readHistory(env, filter, limit, after.data)

	const entries = page.entries.map(({ sha, date, author, message, published, tooLarge, changes }) => ({
		commit: sha,
		date,
		author: author.login ?? author.name,
		message: message.split("\n", 1)[0],
		published,
		tooLarge,
		changes,
	}))

	return toolResult({ entries, cursor: page.cursor, remaining: page.remaining })
}
