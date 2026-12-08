import { sign } from "@octokit/webhooks-methods"
import { DELIVERY_PREFIX, DELIVERY_TTL_SECONDS } from "../constants"
import type { Env } from "../types"

export async function firstDelivery(env: Env, body: string): Promise<boolean> {
	const key = `${DELIVERY_PREFIX}${await sign(env.GITHUB_WEBHOOK_SECRET, body)}`

	if ((await env.OAUTH_KV.get(key)) !== null) return false

	await env.OAUTH_KV.put(key, "1", { expirationTtl: DELIVERY_TTL_SECONDS })

	return true
}
