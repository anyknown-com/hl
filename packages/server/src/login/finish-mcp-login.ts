import type { AuthRequest } from "@cloudflare/workers-oauth-provider"
import type { Context } from "hono"
import { askedScopes } from "../oauth/asked-scopes"
import type { AppEnv, Grant, GrantProps, Tokens } from "../types"

export async function finishMcpLogin(
	c: Context<AppEnv>,
	grant: Grant,
	tokens: Tokens,
	request: AuthRequest,
): Promise<Response> {
	const props: GrantProps = { ...grant, tokens }

	const { redirectTo } = await c.env.OAUTH_PROVIDER.completeAuthorization({
		request,
		userId: String(grant.id),
		metadata: {},
		scope: askedScopes(request.scope),
		props,
	})

	return c.redirect(redirectTo)
}
