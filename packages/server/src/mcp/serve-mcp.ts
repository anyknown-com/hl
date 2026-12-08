import { createMcpHandler, originValidationResponse } from "@modelcontextprotocol/server"
import { grantPropsSchema } from "../schemas"
import type { Env } from "../types"
import { mcpServer } from "./mcp-server"
import { tokenScopeSchema } from "./schemas"

export const serveMcp = {
	fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const props = grantPropsSchema.parse(ctx.props)
		const { scope } = tokenScopeSchema.parse(ctx).auth
		const rejected = originValidationResponse(request, [new URL(env.ORIGIN).hostname])

		return rejected === undefined
			? createMcpHandler(() => mcpServer(env, props, scope)).fetch(request)
			: Promise.resolve(rejected)
	},
}
