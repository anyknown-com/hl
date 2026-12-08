import { CALLBACK_PATH, GITHUB_OAUTH } from "../constants"
import type { Env } from "../types"
import { codeChallenge } from "./code-challenge"

export async function githubAuthorizeUrl(env: Env, state: string, verifier: string): Promise<string> {
	const url = new URL(`${GITHUB_OAUTH}/authorize`)

	url.search = new URLSearchParams({
		client_id: env.GITHUB_CLIENT_ID,
		redirect_uri: `${env.ORIGIN}${CALLBACK_PATH}`,
		state,
		scope: "offline_access",
		code_challenge: await codeChallenge(verifier),
		code_challenge_method: "S256",
	}).toString()

	return url.toString()
}
