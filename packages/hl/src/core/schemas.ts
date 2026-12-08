import { z } from "zod"
import { BUNDLE_HASH, LOCALE_NAME } from "./constants"

const targetSchema = z.strictObject({
	include: z.array(z.string()).min(1),
	out: z.string(),
	ts: z.string().optional(),
	swift: z.string().optional(),
	swiftBundle: z.enum(["module", "main"]).default("module"),
	swiftBundledPath: z.string().min(1).default("bundled"),
	bucket: z.string().optional(),
})

export const configSchema = z
	.strictObject({
		project: z.string(),
		source: z.string(),
		fallback: z.string().optional(),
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
	.refine(
		(config) => config.fallback === undefined || config.locales.includes(config.fallback),
		"locales must include the fallback locale",
	)
	.transform((config) => ({ ...config, fallback: config.fallback ?? config.source }))

export const messagesSchema = z.record(z.string(), z.string())

export const metaSchema = z.strictObject({
	maps: z.array(z.string()).optional(),
	descriptions: z.record(z.string(), z.string()).optional(),
})

export const builtAtSchema = z.iso
	.datetime({ offset: true })
	.transform((value) => new Date(value).toISOString())

const bundleHashesSchema = z.record(z.string().regex(LOCALE_NAME), z.string().regex(BUNDLE_HASH))

export const bundleSchema = z.strictObject({ builtAt: z.iso.datetime(), messages: messagesSchema })

export const buildSchema = z.strictObject({ builtAt: z.iso.datetime(), locales: bundleHashesSchema })

export const manifestSchema = z.strictObject({
	version: z.number().int().positive(),
	published: z.iso.datetime(),
	builtAt: z.iso.datetime(),
	locales: bundleHashesSchema,
})

export const versionsSchema = z.array(manifestSchema)
