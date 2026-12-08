import { CHECK_INTERVAL_MS } from "../constants"
import { oauthToken } from "../github"
import type { Env, Session, Tokens } from "../types"
import { readSession } from "./read-session"

export async function freshTokens(env: Env, id: string, { tokens }: Session): Promise<Tokens | undefined> {
	if (tokens.expiresAt - Date.now() > CHECK_INTERVAL_MS) return tokens

	const refreshed = await oauthToken(env, { grant_type: "refresh_token", refresh_token: tokens.refreshToken })

	if (refreshed !== undefined) return refreshed

	const latest = await readSession(env, id)

	return latest !== undefined && latest.tokens.refreshToken !== tokens.refreshToken
		? latest.tokens
		: undefined
}
