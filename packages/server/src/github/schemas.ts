import { z } from "zod"

export const userSchema = z.object({ id: z.number(), login: z.string() })

export const repoSchema = z.object({
	permissions: z.object({ admin: z.boolean(), push: z.boolean(), pull: z.boolean() }),
})

export const permissionSchema = z.object({ permission: z.string(), user: z.object({ id: z.number() }) })

export const installationSchema = z.object({ id: z.number() })

export const appTokenSchema = z.object({ token: z.string(), expires_at: z.string() })

export const oauthTokenSchema = z.object({
	access_token: z.string(),
	refresh_token: z.string(),
	expires_in: z.number(),
})

export const graphqlSchema = z.object({
	data: z.unknown(),
	errors: z.array(z.object({ message: z.string() })).optional(),
})

export const treeSchema = z.object({
	tree: z.array(z.object({ path: z.string(), type: z.string(), sha: z.string() })),
	truncated: z.boolean(),
})
