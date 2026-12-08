import { codeChallenge } from "../src/login/code-challenge"
import { REDIRECT_URI } from "./oauth-client"
import { ORIGIN } from "./worker"

export async function authorizePath(clientId: string, verifier: string): Promise<string> {
	const query = new URLSearchParams({
		response_type: "code",
		client_id: clientId,
		redirect_uri: REDIRECT_URI,
		state: "client-state",
		code_challenge: await codeChallenge(verifier),
		code_challenge_method: "S256",
		resource: `${ORIGIN}/mcp`,
	})

	return `/oauth/authorize?${query}`
}
