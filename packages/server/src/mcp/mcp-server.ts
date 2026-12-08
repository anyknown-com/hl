import { McpServer } from "@modelcontextprotocol/server"
import type { Env, GrantProps } from "../types"
import { getInputSchema, removeInputSchema, searchInputSchema, setInputSchema } from "./schemas"
import { checkTool } from "./tools/check-tool"
import { getTool } from "./tools/get-tool"
import { publishTool } from "./tools/publish-tool"
import { removeTool } from "./tools/remove-tool"
import { searchTool } from "./tools/search-tool"
import { setTool } from "./tools/set-tool"

const readOnly = { readOnlyHint: true, openWorldHint: false }

export function mcpServer(env: Env, { tokens }: GrantProps): McpServer {
	const repo = `${env.REPO} (branch ${env.BRANCH})`

	const server = new McpServer(
		{ name: "hl", version: "1.0.0" },
		{
			instructions: [
				`This server reads and edits the interface text of ${repo}, with hl.`,
				'A key is "<namespace>.<name>", for example "app.title". Each key has one message per locale.',
				"People write the messages of the human-written locales. hl translates the other locales.",
				"Use search or get to read. Use set or remove to change messages: each call makes one commit.",
			].join("\n"),
		},
	)

	server.registerTool(
		"search",
		{
			title: "Search messages",
			description: `Find keys in the catalog at the head of ${repo}. Every filter you give must match. Returns the total count and up to limit entries, each with its messages, description, missing and stale locales, and check problems.`,
			inputSchema: searchInputSchema,
			annotations: readOnly,
		},
		(input) => searchTool(env, input),
	)

	server.registerTool(
		"get",
		{
			title: "Get one key",
			description: `Read one key at the head of ${repo}: its message in every locale, its description, its missing and stale locales, and its check problems. Also names the source locale and the human-written locales, which are the only locales that set accepts.`,
			inputSchema: getInputSchema,
			annotations: readOnly,
		},
		(input) => getTool(env, input),
	)

	server.registerTool(
		"set",
		{
			title: "Set messages",
			description: `Add or change messages of several keys, as one commit by you on ${repo}. Give messages only in human-written locales. hl checks every message first: if there is a problem, nothing changes and the problems come back. Then hl translates the changed keys into the other locales and commits them with hl.lock.json and the generated files. A change to the arguments of a message that code calls is refused. You must be able to push to the repo.`,
			inputSchema: setInputSchema,
			annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		(input) => setTool(env, tokens.accessToken, input),
	)

	server.registerTool(
		"remove",
		{
			title: "Remove map entries",
			description: `Remove map entries of several keys, with their translations, descriptions and lock entries, as one commit by you on ${repo}. A key that code calls directly cannot be removed here. You must be able to push to the repo.`,
			inputSchema: removeInputSchema,
			annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false },
		},
		(input) => removeTool(env, tokens.accessToken, input),
	)

	server.registerTool(
		"check",
		{
			title: "Check the catalog",
			description: `Run hl check on the catalog at the head of ${repo}. Returns every problem with its file, key and issue. An empty list means that the catalog passes.`,
			annotations: readOnly,
		},
		() => checkTool(env),
	)

	server.registerTool(
		"publish",
		{
			title: `Publish the ${env.PUBLISH_TARGET} target`,
			description: `Publish the ${env.PUBLISH_TARGET} bundles that are committed at the head of ${repo} to the public bucket: upload the bundles that the bucket does not have, add a version to versions.json, and point manifest.json at it. Does nothing when manifest.json already names this build. You must be able to push to the repo.`,
			annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		() => publishTool(env, tokens.accessToken),
	)

	return server
}
