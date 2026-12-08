import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import type { Env } from "../../types"
import { JOBS_LISTED } from "../constants"
import type { jobsInputSchema } from "../schemas"
import { toolResult } from "../tool-result"

export async function jobsTool(env: Env, { id }: z.output<typeof jobsInputSchema>): Promise<CallToolResult> {
	const writer = env.REPO_WRITER.getByName(env.REPO)

	if (id === undefined) return toolResult({ jobs: (await writer.jobs()).slice(0, JOBS_LISTED) })

	const found = await writer.job(id)

	return found === undefined ? toolResult({ error: `There is no job "${id}".` }, true) : toolResult(found)
}
