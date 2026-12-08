import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import { currentCatalog, searchEntries } from "../../catalog"
import type { Env } from "../../types"
import type { searchInputSchema } from "../schemas"
import { toolResult } from "../tool-result"

export async function searchTool(
	env: Env,
	{ limit, ...filter }: z.output<typeof searchInputSchema>,
): Promise<CallToolResult> {
	const { commit, snapshot } = await currentCatalog(env)
	const entries = searchEntries(snapshot, filter)

	return toolResult({ commit, total: entries.length, entries: entries.slice(0, limit) })
}
