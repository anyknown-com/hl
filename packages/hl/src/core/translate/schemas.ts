import { z } from "zod"

export const lockSchema = z.record(z.string(), z.record(z.string(), z.string()))

export const glossarySchema = z.record(z.string(), z.record(z.string(), z.string()))

export const styleSchema = z.record(z.string(), z.string())

export const translationSchema = z.strictObject({
	messages: z.array(z.strictObject({ key: z.string(), message: z.string() })),
})
