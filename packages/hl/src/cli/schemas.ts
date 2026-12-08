import { z } from "zod"

const localesSchema = z.record(z.string(), z.string())

export const buildSchema = z.strictObject({ builtAt: z.iso.datetime(), locales: localesSchema })

export const manifestSchema = z.strictObject({
	version: z.number().int().positive(),
	published: z.iso.datetime(),
	builtAt: z.iso.datetime(),
	locales: localesSchema,
})

export const versionsSchema = z.array(manifestSchema)

export const s3EnvSchema = z.object({
	AWS_ACCESS_KEY_ID: z.string().min(1),
	AWS_SECRET_ACCESS_KEY: z.string().min(1),
	AWS_ENDPOINT_URL_S3: z.url().transform((url) => url.replace(/\/+$/, "")),
	AWS_REGION: z.string().default("auto"),
})
