import { CHECK_INTERVAL_MS } from "../constants"
import type { Env, Tokens } from "../types"
import { oauthToken } from "./oauth-token"

export async function renewTokens(env: Env, tokens: Tokens): Promise<Tokens | undefined> {
	if (tokens.expiresAt - Date.now() > CHECK_INTERVAL_MS) return tokens

	return oauthToken(env, { grant_type: "refresh_token", refresh_token: tokens.refreshToken })
}
