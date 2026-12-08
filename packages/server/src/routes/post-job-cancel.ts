import type { Context } from "hono"
import { repoPermissions } from "../github"
import { jobAnswer } from "../jobs/job-answer"
import type { AppEnv } from "../types"
import { commitAuthor } from "../write"

export async function postJobCancel(c: Context<AppEnv>): Promise<Response> {
	const token = c.var.session.tokens.accessToken
	const permissions = await repoPermissions(c.env, token)

	if (permissions?.push !== true) return c.json({ error: "You cannot push to this repo." }, 403)

	const writer = c.env.REPO_WRITER.getByName(c.env.REPO)
	const canceled = await writer.cancelJob(c.req.param("id")!, await commitAuthor(token), permissions.admin)
	const { status, body } = jobAnswer(canceled)

	return c.json(body, status)
}
