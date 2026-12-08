import type { CallToolResult } from "@modelcontextprotocol/server"
import type { z } from "zod"
import { jobAnswer } from "../../jobs/job-answer"
import { jobAuthor } from "../../jobs/job-author"
import type { Env } from "../../types"
import type { translateInputSchema } from "../schemas"
import { toolResult } from "../tool-result"

export async function translateTool(
	env: Env,
	token: string,
	{ confirm, ...request }: z.output<typeof translateInputSchema>,
): Promise<CallToolResult> {
	const author = await jobAuthor(env, token)

	if (author === undefined) return toolResult({ error: `You cannot push to ${env.REPO}.` }, true)

	const writer = env.REPO_WRITER.getByName(env.REPO)
	const result = confirm ? await writer.startJob(author, request) : await writer.previewJob(author, request)
	const { status, body } = jobAnswer(result)

	return toolResult(body, status >= 400)
}
