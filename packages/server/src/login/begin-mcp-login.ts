import type { ApprovedConsent } from "@cloudflare/workers-oauth-provider"
import type { Env } from "../types"
import { githubAuthorizeUrl } from "./github-authorize-url"
import { newVerifier } from "./new-verifier"

export async function beginMcpLogin(env: Env, { request, headers }: ApprovedConsent): Promise<Response> {
	const verifier = newVerifier()
	const upstream = await env.OAUTH_PROVIDER.beginUpstream(request, { data: { verifier }, headers })

	upstream.headers.set("location", await githubAuthorizeUrl(env, upstream.state, verifier))

	return new Response(null, { status: 302, headers: upstream.headers })
}
