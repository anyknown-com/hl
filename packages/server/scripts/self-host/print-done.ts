import { MCP_PATH, STUDIO_PATH } from "../../src/constants.ts"
import type { Deps } from "./types.ts"

export function printDone(deps: Pick<Deps, "print">, origin: string): void {
	deps.print("")
	deps.print(`The studio: ${origin}${STUDIO_PATH}`)
	deps.print("Add the MCP server to Claude Code:")
	deps.print(`  claude mcp add --transport http hl ${origin}${MCP_PATH}`)
	deps.print("Then run /mcp in Claude Code, choose hl, and log in with GitHub.")
}
