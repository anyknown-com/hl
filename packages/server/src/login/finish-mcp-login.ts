import type { AuthRequest } from "@cloudflare/workers-oauth-provider"
import type { Context } from "hono"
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
		userId: grant.login,
		metadata: {},
		scope: request.scope,
		props,
	})

	return c.redirect(redirectTo)
}
