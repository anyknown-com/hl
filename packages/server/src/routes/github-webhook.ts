import { verify } from "@octokit/webhooks-methods"
import type { Context } from "hono"
import { refreshCatalog } from "../catalog"
import type { AppEnv } from "../types"
import { firstDelivery } from "./first-delivery"
import { watchedPush } from "./watched-push"

export async function githubWebhook(c: Context<AppEnv>): Promise<Response> {
	const body = await c.req.text()
	const signature = c.req.header("x-hub-signature-256") ?? ""
	const valid = await verify(c.env.GITHUB_WEBHOOK_SECRET, body, signature).catch(() => false)
	const watched = valid && watchedPush(c.env, c.req.header("x-github-event"), body)

	if (!valid) return c.json({ error: "Bad signature." }, 401)
	if (watched && (await firstDelivery(c.env, body))) c.executionCtx.waitUntil(refreshCatalog(c.env))

	return c.body(null, 202)
}
