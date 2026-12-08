import { z } from "zod"

export const loginStateSchema = z.object({ flow: z.literal("studio"), verifier: z.string() })

export const upstreamDataSchema = z.object({ verifier: z.string() })

export const sessionSchema = z.object({
	id: z.number(),
	login: z.string(),
	access: z.enum(["read", "write"]),
	tokens: z.object({ accessToken: z.string(), refreshToken: z.string(), expiresAt: z.number() }),
	checkedAt: z.number(),
})

export const grantPropsSchema = sessionSchema.omit({ checkedAt: true })

export const consentFormSchema = z.object({
	handle: z.string(),
	decision: z.enum(["approve", "read", "deny"]),
})

export const filterSchema = z.object({
	key: z.string().optional(),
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
