import { McpServer } from "@modelcontextprotocol/server"
import type { Env, GrantProps } from "../types"
import { TRANSLATION_OFF } from "../write/constants"
import { translates } from "../write/translates"
import { registerReadTools } from "./register-read-tools"
import { registerWriteTools } from "./register-write-tools"

export function mcpServer(env: Env, { id, tokens }: GrantProps, scope: string[]): McpServer {
	const repo = `${env.REPO} (branch ${env.BRANCH})`
	const edits = scope.includes("write")

	const server = new McpServer(
		{ name: "hl", version: "1.0.0" },
		{
			instructions: [
				`This server ${edits ? "reads and edits" : "reads"} the interface text of ${repo}, with hl.`,
				'A key is "<namespace>.<name>", for example "app.title". Each key has one message per locale.',
				`People write the messages of the human-written locales. ${translates(env) ? "hl translates the other locales." : TRANSLATION_OFF}`,
				edits
					? "Use search or get to read, and history to see past changes. Use set or remove to change messages: each call makes one commit. Use translate to fill every missing and stale message, and jobs to follow it."
					: "Use search or get to read, history to see past changes, and jobs to read what Claude translated. This connection cannot change messages.",
			].join("\n"),
		},
	)

	if (scope.includes("read")) registerReadTools(server, env, repo, String(id))
	if (edits) registerWriteTools(server, env, repo, tokens.accessToken)

	return server
}
