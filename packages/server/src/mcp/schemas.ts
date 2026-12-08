import { z } from "zod"
import { SEARCH_LIMIT, SEARCH_LIMIT_MAX } from "../constants"
import { jobRequestSchema } from "../jobs/schemas"
import { HISTORY_LIMIT, HISTORY_LIMIT_MAX } from "../history"
import { historyFilterSchema } from "../history/schemas"
import { removeBodySchema, setBodySchema } from "../schemas"

export const searchInputSchema = z.object({
	key: z.string().optional().describe('Keep only keys that start with this, for example "app.".'),
	text: z
		.string()
		.optional()
		.describe("Keep only keys whose key or message contains this text. Case is ignored."),
	locale: z
		.string()
		.optional()
		.describe('Match text and apply missing and stale in this locale only, for example "de".'),
	missing: z.boolean().optional().describe("Keep only keys that have no message in a locale."),
	stale: z.boolean().optional().describe("Keep only keys with a translation older than its source message."),
	errors: z.boolean().optional().describe("Keep only keys with a check problem."),
	limit: z
		.number()
		.int()
		.min(1)
		.max(SEARCH_LIMIT_MAX)
		.default(SEARCH_LIMIT)
		.describe("The maximum number of entries to return."),
})

export const getInputSchema = z.object({
	key: z.string().describe('The full key, for example "app.title".'),
})

export const historyInputSchema = z.object({
	key: historyFilterSchema.shape.key.describe(
		'Keep only changes to keys that start with this, for example "app.title".',
	),
	locale: historyFilterSchema.shape.locale.describe(
		'Keep only message changes in this locale, for example "de". Description changes are left out.',
	),
	limit: z
		.number()
		.int()
		.min(1)
		.max(HISTORY_LIMIT_MAX)
		.default(HISTORY_LIMIT)
		.describe("The number of commits to read, newest first."),
	cursor: z.string().optional().describe("The cursor of the previous call, to read older commits."),
})

export const setInputSchema = z.object({
	messages: setBodySchema.shape.messages.describe(
		'For each key, the new message per human-written locale. Example: {"app.title": {"en": "Inbox"}}.',
	),
})

export const removeInputSchema = z.object({
	keys: removeBodySchema.shape.keys.min(1).describe('The map entries to remove, for example ["app.zone/a"].'),
})

export const jobsInputSchema = z.object({
	id: z.string().optional().describe("A job id from the list. Without it, the newest jobs come back."),
})

export const translateInputSchema = z.object({
	locales: jobRequestSchema.shape.locales.describe(
		'The translated locales to fill, for example ["de", "ja"]. Empty means every translated locale.',
	),
	namespaces: jobRequestSchema.shape.namespaces.describe(
		'The namespaces to fill, for example ["app"]. Empty means every namespace.',
	),
	confirm: z
		.boolean()
		.default(false)
		.describe("false: only preview the count and the cost. true: start the run."),
})

export const tokenScopeSchema = z.object({ auth: z.object({ scope: z.array(z.string()) }) })
