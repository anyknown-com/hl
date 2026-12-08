import { jobRoute } from "./job-route"

export const postJob = jobRoute((author, request, env) =>
	env.REPO_WRITER.getByName(env.REPO).startJob(author, request),
)
