import type {
	TokenExchangeCallbackOptions,
	TokenExchangeCallbackResult,
} from "@cloudflare/workers-oauth-provider"
import { GrantType, OAuthError } from "@cloudflare/workers-oauth-provider"
import { unanswered } from "../github"
import { grantPropsSchema } from "../schemas"
import type { Env } from "../types"
import { recheckGrant } from "./recheck-grant"

export async function refreshGrant({
	grantType,
	props,
	env,
}: TokenExchangeCallbackOptions<Env>): Promise<TokenExchangeCallbackResult | undefined> {
	if (grantType !== GrantType.REFRESH_TOKEN) return undefined

	const current = grantPropsSchema.safeParse(props).data
	const newProps = current === undefined ? undefined : await recheckGrant(env, current).catch(unanswered)

	if (newProps === "retry") {
		const description = "GitHub did not answer. Try again."

		throw new OAuthError("temporarily_unavailable", { description, statusCode: 503 })
	}

	if (newProps === undefined) {
		throw new OAuthError("invalid_grant", {
			description: "This GitHub account has no access to this hl server.",
		})
	}

	return { newProps }
}
