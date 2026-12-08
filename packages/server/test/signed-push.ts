import { sign } from "@octokit/webhooks-methods"
import { env } from "cloudflare:workers"
import { call } from "./worker"

export async function signedPush(ref = "refs/heads/main"): Promise<Response> {
	const repository = { full_name: "anyknown-com/loop" }
	const body = JSON.stringify({ ref, before: crypto.randomUUID(), after: "f".repeat(40), repository })
	const signature = await sign(env.GITHUB_WEBHOOK_SECRET, body)

	return call("/api/github/webhook", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			"x-github-event": "push",
			"x-hub-signature-256": signature,
		},
		body,
	})
}
