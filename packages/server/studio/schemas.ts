import { z } from "zod"
import { filterSchema } from "../src/schemas"

export const bootSchema = z.object({
	login: z.string(),
	access: z.enum(["read", "write"]),
	repo: z.string(),
	branch: z.string(),
	translates: z.enum(["true", "false"]).transform((value) => value === "true"),
})

export const studioFilterSchema = filterSchema.omit({ locale: true }).extend({
	namespace: z.string().optional(),
	locales: z
		.string()
		.transform((value) => value.split(","))
		.optional(),
})

export const lastLocalesSchema = z.array(z.string()).optional().catch(undefined)

export const localeSetsSchema = z
	.array(z.object({ name: z.string(), locales: z.array(z.string()) }))
	.catch([])

export const savedSchema = z.object({
	commit: z.string(),
	url: z.string(),
	translated: z.record(z.string(), z.number()),
})

export const problemsSchema = z.object({
	problems: z.array(z.object({ file: z.string(), key: z.string(), issue: z.string() })),
})

export const limitedSchema = z.object({ error: z.string().optional() }).catch({})
