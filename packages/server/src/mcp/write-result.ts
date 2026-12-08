import type { CallToolResult } from "@modelcontextprotocol/server"
import type { Env } from "../types"
import type { WriteResult } from "../write"
import { toolResult } from "./tool-result"

export function writeResult(env: Env, result: WriteResult): CallToolResult {
	if (result.status === "problems") return toolResult({ problems: result.problems }, true)
	if (result.status === "forbidden") return toolResult({ error: `You cannot push to ${env.REPO}.` }, true)
	if (result.status === "limited") return toolResult({ error: result.error }, true)

	if (result.status === "conflict") {
		return toolResult(
			{ error: `${env.BRANCH} moved twice during the write. Nothing changed. Try again.` },
			true,
		)
	}

	const { commit, url, translated } = result

	return toolResult({ commit, url, translated })
}
