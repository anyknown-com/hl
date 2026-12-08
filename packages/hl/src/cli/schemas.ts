import { z } from "zod"

const targetSchema = z.strictObject({
	include: z.array(z.string()).min(1),
	out: z.string(),
	ts: z.string().optional(),
	swift: z.string().optional(),
})

export const configSchema = z
	.strictObject({
		project: z.string(),
		source: z.string(),
		locales: z.array(z.string()),
		human: z.array(z.string()),
		catalog: z.string(),
		targets: z.record(z.string(), targetSchema),
	})
	.refine((config) => config.locales.includes(config.source), "locales must include the source locale")
	.refine(
		(config) => config.human.every((locale) => config.locales.includes(locale)),
		"human must be in locales",
	)

export const messagesSchema = z.record(z.string(), z.string())

export const metaSchema = z.strictObject({
	maps: z.array(z.string()).optional(),
	descriptions: z.record(z.string(), z.string()).optional(),
})

export const builtAtSchema = z.iso
	.datetime({ offset: true })
	.transform((value) => new Date(value).toISOString())
