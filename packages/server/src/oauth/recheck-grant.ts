import { checkAccess, renewTokens } from "../github"
import type { Env, GrantProps } from "../types"

export async function recheckGrant(
	env: Env,
	{ id, tokens }: GrantProps,
): Promise<GrantProps | "retry" | undefined> {
	const renewed = await renewTokens(env, tokens)
	const grant = await checkAccess(env, (renewed ?? tokens).accessToken, id)

	if (grant === undefined) return undefined

	return renewed === undefined ? "retry" : { ...grant, tokens: renewed }
}
