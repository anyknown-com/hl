import { jobRoute } from "./job-route"

export const postJobPreview = jobRoute((author, request, env) =>
	env.REPO_WRITER.getByName(env.REPO).previewJob(author, request),
)
