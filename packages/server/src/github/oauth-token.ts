import { GITHUB_OAUTH, USER_AGENT } from "../constants"
import type { Env, Tokens } from "../types"
import { oauthTokenSchema } from "./schemas"

export async function oauthToken(env: Env, grant: Record<string, string>): Promise<Tokens | undefined> {
	const response = await fetch(`${GITHUB_OAUTH}/access_token`, {
		method: "POST",
		headers: { accept: "application/json", "user-agent": USER_AGENT },
		body: new URLSearchParams({
			client_id: env.GITHUB_CLIENT_ID,
			client_secret: env.GITHUB_CLIENT_SECRET,
			...grant,
		}),
	})

	if (!response.ok) throw new Error(`GitHub token endpoint: HTTP ${response.status}`)

	const result = oauthTokenSchema.safeParse(await response.json())

	if (!result.success) return undefined

	const { access_token, refresh_token, expires_in } = result.data

	return { accessToken: access_token, refreshToken: refresh_token, expiresAt: Date.now() + expires_in * 1000 }
}
