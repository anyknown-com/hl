import githubAppJwt from "universal-github-app-jwt"
import { APP_TOKEN_MARGIN_MS } from "../constants"
import type { Env } from "../types"
import { githubApi } from "./github-api"
import { readJson } from "./read-json"
import { appTokenSchema, installationSchema } from "./schemas"

let cached: { token: string; expiresAt: number } | undefined

export async function appToken(env: Env): Promise<string> {
	if (cached !== undefined && cached.expiresAt - Date.now() > APP_TOKEN_MARGIN_MS) return cached.token

	const app = await githubAppJwt({ id: env.GITHUB_APP_ID, privateKey: env.GITHUB_APP_PRIVATE_KEY })
	const found = await githubApi(app.token, `/repos/${env.REPO}/installation`)
	const installation = await readJson(found, installationSchema)
	const path = `/app/installations/${installation.id}/access_tokens`
	const created = await readJson(await githubApi(app.token, path, { method: "POST" }), appTokenSchema)

	cached = { token: created.token, expiresAt: Date.parse(created.expires_at) }

	return created.token
}
