import { MCP_SCOPES } from "../constants"

export function askedScopes(scope: string[]): string[] {
	return scope.includes("read") && !scope.includes("write") ? ["read"] : MCP_SCOPES
}
