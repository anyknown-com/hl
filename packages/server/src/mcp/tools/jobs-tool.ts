import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import type { JobEvent } from "../../jobs/types"
import type { Env } from "../../types"
import { JOBS_LISTED } from "../constants"
import type { jobsInputSchema } from "../schemas"
import { toolResult } from "../tool-result"

const labelled = (event: JobEvent) => {
	if (event.type !== "rejected" && event.type !== "skipped") return event

	const { reason, ...rest } = event

	return { ...rest, fromRepository: { reason } }
}

export async function jobsTool(env: Env, { id }: z.output<typeof jobsInputSchema>): Promise<CallToolResult> {
	const writer = env.REPO_WRITER.getByName(env.REPO)

	if (id === undefined) return toolResult({ jobs: (await writer.jobs()).slice(0, JOBS_LISTED) })

	const found = await writer.job(id)

	if (found === undefined) return toolResult({ error: `There is no job "${id}".` }, true)

	return toolResult({ job: found.job, events: found.events.map(labelled) })
}
