import type { CallToolResult } from "@modelcontextprotocol/server"

export function toolResult(value: unknown, isError = false): CallToolResult {
	return { content: [{ type: "text", text: JSON.stringify(value) }], isError }
}
