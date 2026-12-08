import type {
	TokenExchangeCallbackOptions,
	TokenExchangeCallbackResult,
} from "@cloudflare/workers-oauth-provider"
import { GrantType, OAuthError } from "@cloudflare/workers-oauth-provider"
import { checkAccess, renewTokens } from "../github"
import { grantPropsSchema } from "../schemas"
import type { Env, GrantProps } from "../types"

export async function refreshGrant({
	grantType,
	props,
	env,
}: TokenExchangeCallbackOptions<Env>): Promise<TokenExchangeCallbackResult | undefined> {
	if (grantType !== GrantType.REFRESH_TOKEN) return undefined

	const { tokens } = grantPropsSchema.parse(props)
	const renewed = await renewTokens(env, tokens)
	const grant = renewed === undefined ? undefined : await checkAccess(env, renewed.accessToken)

	if (renewed !== undefined && grant !== undefined) {
		const newProps: GrantProps = { ...grant, tokens: renewed }

		return { newProps }
	}

	if (renewed === undefined && (await checkAccess(env, tokens.accessToken)) !== undefined) {
		const description = "GitHub refused to refresh the token. Try again."

		throw new OAuthError("temporarily_unavailable", { description, statusCode: 503 })
	}

	throw new OAuthError("invalid_grant", {
		description: "This GitHub account has no access to this hl server.",
	})
}
