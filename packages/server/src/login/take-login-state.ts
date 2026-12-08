import type { Context } from "hono"
import type { AppEnv, LoginState, McpLogin } from "../types"
import { takeMcpState } from "./take-mcp-state"
import { takeStudioState } from "./take-studio-state"

export async function takeLoginState(c: Context<AppEnv>): Promise<LoginState | McpLogin | undefined> {
	return (await takeStudioState(c)) ?? takeMcpState(c)
}
