import { CLOUDFLARE_API, NO_SUBDOMAIN } from "./constants.ts"
import { authTokenSchema, subdomainSchema } from "./schemas.ts"
import type { Deps } from "./types.ts"

export async function workersDevOrigin(
	deps: Pick<Deps, "wrangler" | "fetch">,
	name: string,
	accountId: string,
) {
	const auth = authTokenSchema.parse(JSON.parse(await deps.wrangler(["auth", "token", "--json"])))

	const headers =
		"token" in auth
			? { authorization: `Bearer ${auth.token}` }
			: { "x-auth-key": auth.key, "x-auth-email": auth.email }

	const response = await deps.fetch(`${CLOUDFLARE_API}/accounts/${accountId}/workers/subdomain`, { headers })
	const { result } = subdomainSchema.parse(await response.json())

	if (!result) throw new Error(NO_SUBDOMAIN)

	return `https://${name}.${result.subdomain}.workers.dev`
}
