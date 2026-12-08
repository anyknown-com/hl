import { z } from "zod"

export const loginStateSchema = z.object({ flow: z.literal("studio"), verifier: z.string() })

export const sessionSchema = z.object({
	login: z.string(),
	access: z.enum(["read", "write"]),
	tokens: z.object({ accessToken: z.string(), refreshToken: z.string(), expiresAt: z.number() }),
	checkedAt: z.number(),
})

export const filterSchema = z.object({
	text: z.string().optional(),
	locale: z.string().optional(),
	missing: z.stringbool().optional(),
	stale: z.stringbool().optional(),
	errors: z.stringbool().optional(),
})

export const pushSchema = z.object({ ref: z.string(), repository: z.object({ full_name: z.string() }) })

export const setBodySchema = z.strictObject({
	messages: z.record(z.string(), z.record(z.string(), z.string())),
})

export const removeBodySchema = z.strictObject({ keys: z.array(z.string()) })
