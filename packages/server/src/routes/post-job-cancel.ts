import type { Context } from "hono"
import { jobAnswer } from "../jobs/job-answer"
import { jobAuthor } from "../jobs/job-author"
import type { AppEnv } from "../types"

export async function postJobCancel(c: Context<AppEnv>): Promise<Response> {
	const author = await jobAuthor(c.env, c.var.session.tokens.accessToken)

	if (author === undefined) return c.json({ error: "You cannot push to this repo." }, 403)

	const canceled = await c.env.REPO_WRITER.getByName(c.env.REPO).cancelJob(c.req.param("id")!, author.login)
	const { status, body } = jobAnswer(canceled)

	return c.json(body, status)
}
