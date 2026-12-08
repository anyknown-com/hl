import type { CallToolResult } from "@modelcontextprotocol/server"
import { currentCatalog } from "../../catalog"
import type { Env } from "../../types"
import { toolResult } from "../tool-result"

export async function checkTool(env: Env): Promise<CallToolResult> {
	const { commit, snapshot } = await currentCatalog(env)

	return toolResult({ commit, problems: snapshot.problems })
}
