import { Hono } from "hono"
import { bundleAnswer } from "./bundles"
import { AUTHORIZE_PATH, CALLBACK_PATH, STUDIO_PATH, WEBHOOK_PATH } from "./constants"
import { anonymousLimit, harden, httpsOnly, misconfigured, secure } from "./guard"
import { requireSession } from "./middleware/require-session"
import { webhookBodyLimit } from "./middleware/webhook-body-limit"
import { writeBodyLimit } from "./middleware/write-body-limit"
import { writeGuard } from "./middleware/write-guard"
import { oauthProvider, oauthRoute } from "./oauth"
import { answerConsent } from "./routes/answer-consent"
import { getEntry } from "./routes/get-entry"
import { getHistoryEntry } from "./routes/get-history-entry"
import { getJob } from "./routes/get-job"
import { githubCallback } from "./routes/github-callback"
import { githubWebhook } from "./routes/github-webhook"
import { listEntries } from "./routes/list-entries"
import { listHistory } from "./routes/list-history"
import { listJobs } from "./routes/list-jobs"
import { logout } from "./routes/logout"
import { me } from "./routes/me"
import { postJob } from "./routes/post-job"
import { postJobCancel } from "./routes/post-job-cancel"
import { postJobPreview } from "./routes/post-job-preview"
import { postRemove } from "./routes/post-remove"
import { postSet } from "./routes/post-set"
import { showConsent } from "./routes/show-consent"
import { studioLogin } from "./routes/studio-login"
import { studioPage } from "./routes/studio-page"
import type { AppEnv, Env } from "./types"

const app = new Hono<AppEnv>()

app.get(`${STUDIO_PATH}/login`, studioLogin)
app.get(CALLBACK_PATH, githubCallback)
app.post(WEBHOOK_PATH, webhookBodyLimit, githubWebhook)
app.get(AUTHORIZE_PATH, oauthRoute(showConsent))
app.post(AUTHORIZE_PATH, oauthRoute(answerConsent))

app.use(STUDIO_PATH, requireSession)
app.use(`${STUDIO_PATH}/history`, requireSession)
app.use(`${STUDIO_PATH}/jobs/*`, requireSession)
app.use("/api/*", writeGuard, requireSession)

app.get(STUDIO_PATH, studioPage)
app.get(`${STUDIO_PATH}/history`, studioPage)
app.get(`${STUDIO_PATH}/jobs/*`, studioPage)
app.get("/api/me", me)
app.get("/api/entries", listEntries)
app.get("/api/entries/:key{.+}", getEntry)
app.get("/api/history", listHistory)
app.get("/api/history/:sha", getHistoryEntry)
app.post("/api/logout", logout)
app.post("/api/set", writeBodyLimit, postSet)
app.post("/api/remove", writeBodyLimit, postRemove)
app.get("/api/jobs", listJobs)
app.get("/api/jobs/:id", getJob)
app.post("/api/jobs/preview", writeBodyLimit, postJobPreview)
app.post("/api/jobs", writeBodyLimit, postJob)
app.post("/api/jobs/:id/cancel", postJobCancel)

export { HistoryWarmer } from "./warmer"
export { RepoWriter } from "./write"

const appAnswer = async (request: Request, env: Env, ctx: ExecutionContext): Promise<Response> =>
	misconfigured(env) ??
	(await anonymousLimit(request, env)) ??
	(await oauthProvider(env, app).fetch(request, env, ctx))

export default {
	fetch: async (request: Request, env: Env, ctx: ExecutionContext): Promise<Response> => {
		const redirect = httpsOnly(request)

		if (redirect !== undefined) return harden(redirect)

		const bundle = await bundleAnswer(request, env)

		return bundle === undefined ? harden(await appAnswer(request, env, ctx)) : secure(bundle)
	},
	scheduled: (_controller: ScheduledController, env: Env): Promise<void> =>
		env.HISTORY_WARMER.getByName(env.REPO).wake(),
}
