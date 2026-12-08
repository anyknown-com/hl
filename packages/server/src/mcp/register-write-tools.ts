import type { McpServer } from "@modelcontextprotocol/server"
import type { Env } from "../types"
import {
	MAX_KEYS,
	MAX_MESSAGE_LENGTH,
	PLAN_WINDOW_MINUTES,
	PLANS_PER_WINDOW,
	SERVER_TRANSLATIONS_PER_DAY,
	TRANSLATIONS_PER_DAY,
	TRANSLATION_OFF,
	WRITES_PER_HOUR,
} from "../write/constants"
import { translates } from "../write/translates"
import { BATCH_THRESHOLD } from "../jobs/constants"
import { removeInputSchema, setInputSchema, translateInputSchema } from "./schemas"
import { publishTool } from "./tools/publish-tool"
import { removeTool } from "./tools/remove-tool"
import { setTool } from "./tools/set-tool"
import { translateTool } from "./tools/translate-tool"

export function registerWriteTools(server: McpServer, env: Env, repo: string, token: string): void {
	server.registerTool(
		"set",
		{
			title: "Set messages",
			description: `Add or change messages of several keys, as one commit by you on ${repo}. Give messages only in human-written locales. hl checks every message first: if there is a problem, nothing changes and the problems come back. ${translates(env) ? "Then hl translates the changed keys into the other locales and commits them with hl.lock.json and the generated files." : TRANSLATION_OFF} A change to the arguments of a message that code calls is refused. One call takes at most ${MAX_KEYS} keys and messages of at most ${MAX_MESSAGE_LENGTH} characters. Each person can make ${WRITES_PER_HOUR} writes per hour and have ${TRANSLATIONS_PER_DAY} messages translated per day, and all users together ${SERVER_TRANSLATIONS_PER_DAY} per day (UTC). You must be able to push to the repo.`,
			inputSchema: setInputSchema,
			annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		(input) => setTool(env, token, input),
	)

	server.registerTool(
		"remove",
		{
			title: "Remove map entries",
			description: `Remove map entries of several keys, with their translations, descriptions and lock entries, as one commit by you on ${repo}. A key that code calls directly cannot be removed here. You must be able to push to the repo.`,
			inputSchema: removeInputSchema,
			annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false },
		},
		(input) => removeTool(env, token, input),
	)

	server.registerTool(
		"publish",
		{
			title: `Publish the ${env.PUBLISH_TARGET} target`,
			description: `Publish the ${env.PUBLISH_TARGET} bundles that are committed at the head of ${repo} to the public bucket: upload the bundles that the bucket does not have, add a version to versions.json, and point manifest.json at it. Does nothing when manifest.json already names this build. You must be able to push to the repo.`,
			annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		() => publishTool(env, token),
	)

	if (!translates(env)) return

	server.registerTool(
		"translate",
		{
			title: "Translate missing and stale messages",
			description: `Translate every missing and stale message of the chosen locales and namespaces on ${repo} with Claude, then commit them once, as you. Without confirm, only answer a preview: the messages, the requests and the estimated cost in US dollars. Show it to the user. Call again with confirm true to start. More than ${BATCH_THRESHOLD} requests go as one Message Batch at half price, which can take up to 24 hours: read its progress with jobs. Only one run can go at a time. Each person can preview or start ${PLANS_PER_WINDOW} runs in ${PLAN_WINDOW_MINUTES} minutes. The daily translation limits of set apply. You must be able to push to the repo.`,
			inputSchema: translateInputSchema,
			annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false },
		},
		(input) => translateTool(env, token, input),
	)
}
