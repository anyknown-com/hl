import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import { currentCatalog, findEntry } from "../../catalog"
import type { Env } from "../../types"
import type { getInputSchema } from "../schemas"
import { toolResult } from "../tool-result"

export async function getTool(env: Env, { key }: z.output<typeof getInputSchema>): Promise<CallToolResult> {
	const { commit, snapshot } = await currentCatalog(env)
	const entry = findEntry(snapshot, key)

	if (entry === undefined)
		return toolResult({ error: `There is no key "${key}". Use search to find keys.` }, true)

	const { source, human, locales } = snapshot

	return toolResult({ commit, source, human, locales, entry })
}
