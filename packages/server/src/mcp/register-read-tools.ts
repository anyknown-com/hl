import type { McpServer } from "@modelcontextprotocol/server"
import type { Env } from "../types"
import { getInputSchema, historyInputSchema, jobsInputSchema, searchInputSchema } from "./schemas"
import { checkTool } from "./tools/check-tool"
import { getTool } from "./tools/get-tool"
import { historyTool } from "./tools/history-tool"
import { jobsTool } from "./tools/jobs-tool"
import { searchTool } from "./tools/search-tool"

const readOnly = { readOnlyHint: true, openWorldHint: false }

export function registerReadTools(server: McpServer, env: Env, repo: string): void {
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
		"check",
		{
			title: "Check the catalog",
			description: `Run hl check on the catalog at the head of ${repo}. Returns every problem with its file, key and issue. An empty list means that the catalog passes.`,
			annotations: readOnly,
		},
		() => checkTool(env),
	)

	server.registerTool(
		"jobs",
		{
			title: "Read translation jobs",
			description: `List the newest jobs on ${repo}, or read one job with its log. Each Claude call of this server is a job: a save that translated messages, or a bulk run started with translate. A job has its kind (direct or batch), who started it, its status, the messages and requests, the Anthropic batch id, the token usage, the cost in US dollars and the commit. Its log has a timestamped event for each step, retry and rejected translation.`,
			inputSchema: jobsInputSchema,
			annotations: readOnly,
		},
		(input) => jobsTool(env, input),
	)

	server.registerTool(
		"history",
		{
			title: "Read the change history",
			description: `List the commits on ${repo} that changed the catalog, newest first, with what changed in each: for each key and locale the message before and after, and description changes. Each change is "added", "changed" or "removed". published is the version of the published ${env.PUBLISH_TARGET} build that first carries the commit: exact is true when that build was made from this commit, false when it was made from a later one. published is null when no published build carries it yet, and absent when the commit has no build. skipped is the number of catalog files of a commit that changed too many to compare; its changes are then empty. Pass the returned cursor to read older commits; it is null at the end. With key or locale, commits without a match are left out, so a page can have fewer entries than limit.`,
			inputSchema: historyInputSchema,
			annotations: readOnly,
		},
		(input) => historyTool(env, input),
	)
}
