import type { Context } from "hono"
import { z } from "zod"
import type { JobRequest, PreviewResult, StartResult } from "../jobs"
import { jobAnswer } from "../jobs/job-answer"
import { jobAuthor } from "../jobs/job-author"
import { jobRequestSchema } from "../jobs/schemas"
import type { AppEnv, Env } from "../types"
import type { Author } from "../write"

type Run = (author: Author, request: JobRequest, env: Env) => Promise<PreviewResult | StartResult>

export function jobRoute(run: Run) {
	return async (c: Context<AppEnv>): Promise<Response> => {
		const body = jobRequestSchema.safeParse(await c.req.json().catch(() => undefined))

		if (!body.success) return c.json({ error: z.prettifyError(body.error) }, 400)

		const author = await jobAuthor(c.env, c.var.session.tokens.accessToken)

		if (author === undefined) return c.json({ error: "You cannot push to this repo." }, 403)

		const { status, body: answer } = jobAnswer(await run(author, body.data, c.env))

		return c.json(answer, status)
	}
}
