import { z } from "zod"

const varsSchema = z.looseObject({
	ORIGIN: z.string(),
	REPO: z.string(),
	BRANCH: z.string(),
	CONFIG_PATH: z.string(),
	PUBLISH_PROJECT: z.string(),
	PUBLISH_TARGET: z.string(),
	ALLOWED_LOGINS: z.array(z.string()),
	GITHUB_APP_ID: z.string(),
	GITHUB_CLIENT_ID: z.string(),
})

export const configSchema = z.looseObject({
	name: z.string(),
	account_id: z.string().optional(),
	vars: varsSchema,
})

export const appSchema = z.object({
	id: z.number(),
	slug: z.string(),
	clientId: z.string(),
	clientSecret: z.string(),
	webhookSecret: z.string(),
	privateKey: z.string(),
})

export const secretsFileSchema = z.object({
	app: appSchema.optional(),
	tokenKey: z.string().optional(),
	manifestCode: z.object({ code: z.string(), receivedAt: z.number() }).optional(),
})

export const conversionSchema = z.object({
	id: z.number(),
	slug: z.string(),
	client_id: z.string(),
	client_secret: z.string(),
	webhook_secret: z.string(),
	pem: z.string(),
})

export const ownerSchema = z.object({ type: z.enum(["User", "Organization"]) })

export const whoamiSchema = z.object({ accounts: z.array(z.object({ id: z.string(), name: z.string() })) })

export const authTokenSchema = z.union([
	z.object({ token: z.string() }),
	z.object({ key: z.string(), email: z.string() }),
])

export const subdomainSchema = z.object({ result: z.object({ subdomain: z.string() }).nullish() })

export const secretListSchema = z.array(z.object({ name: z.string() }))
