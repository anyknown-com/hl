import { authorizationErrorRedirect } from "@cloudflare/workers-oauth-provider"
import type { Context } from "hono"
import { consentPage } from "../oauth/consent-page"
import type { AppEnv } from "../types"

export async function showConsent(c: Context<AppEnv>): Promise<Response> {
	const oauth = c.env.OAUTH_PROVIDER
	const request = await oauth.parseAuthRequest(c.req.raw)

	if (request.codeChallenge === undefined) {
		return c.redirect(authorizationErrorRedirect(request, "invalid_request", "Send a PKCE code_challenge."))
	}

	const details = await oauth.describeConsent(request)
	const { handle, headers } = await oauth.beginConsent(request)

	headers.set("content-type", "text/html; charset=utf-8")

	return new Response(String(await consentPage(details, handle, c.env.REPO)), { headers })
}
