import type { CallToolResult } from "@modelcontextprotocol/server"
import { publishTarget } from "../../publish"
import type { Env } from "../../types"
import { toolResult } from "../tool-result"

export async function publishTool(env: Env, token: string): Promise<CallToolResult> {
	const published = await publishTarget(env, token)

	if (published.status === "forbidden") return toolResult({ error: `You cannot push to ${env.REPO}.` }, true)

	return toolResult(published)
}
