import { encodeBase64Url } from "hono/utils/encode"

export async function codeChallenge(verifier: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))

	return encodeBase64Url(digest).replace(/=+$/, "")
}
