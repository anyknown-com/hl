import { AuthorizationError } from "@cloudflare/workers-oauth-provider"
import type { Context } from "hono"
import { upstreamDataSchema } from "../schemas"
import type { AppEnv, McpLogin } from "../types"

export async function takeMcpState(c: Context<AppEnv>): Promise<McpLogin | undefined> {
	const resumed = await c.env.OAUTH_PROVIDER.finishUpstream(c.req.raw).catch((error: unknown) => {
		if (error instanceof AuthorizationError) return undefined

		throw error
	})

	if (resumed === undefined) return undefined

	for (const cookie of resumed.headers.getSetCookie()) c.header("set-cookie", cookie, { append: true })
	c.header("cache-control", "no-store")

	return { flow: "mcp", ...upstreamDataSchema.parse(resumed.data), request: resumed.request }
}
