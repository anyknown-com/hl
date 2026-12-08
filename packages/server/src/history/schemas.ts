import { z } from "zod"
import { FULL_SHA } from "./constants"

const treeOid = z.object({ oid: z.string() }).nullable()

export const historyFilterSchema = z.object({
	key: z
		.string()
		.regex(/^[\w./-]+$/)
		.optional(),
	locale: z
		.string()
		.regex(/^[\w-]+$/)
		.optional(),
	author: z
		.string()
		.regex(/^[\w.[\]-]+$/)
		.optional(),
})

export const signedCursorSchema = z.tuple([z.base64(), z.base64()])

export const cursorBodySchema = z.tuple([z.string().regex(FULL_SHA), z.number().int().min(0), z.string()])

export const historyQuerySchema = historyFilterSchema.extend({ cursor: z.string().optional() })

export const commitNodeSchema = z.object({
	oid: z.string(),
	url: z.string(),
	committedDate: z.string(),
	message: z.string(),
	author: z
		.object({ name: z.string().nullable(), user: z.object({ login: z.string() }).nullable() })
		.nullable(),
	catalog: treeOid,
	build: z.object({ object: z.object({ text: z.string().nullable().optional() }).nullable() }).nullish(),
	parents: z.object({ nodes: z.array(z.object({ catalog: treeOid })) }),
})

export const historySchema = z.object({
	repository: z.object({
		object: z
			.object({
				history: z.object({
					pageInfo: z.object({ hasNextPage: z.boolean(), endCursor: z.string().nullable() }),
					nodes: z.array(commitNodeSchema),
				}),
			})
			.nullable(),
	}),
})

export const commitSchema = z.object({
	repository: z.object({ object: commitNodeSchema.nullable().catch(null) }),
})

export const partialSchema = z.object({
	data: z.unknown(),
	errors: z
		.array(
			z.object({
				message: z.string(),
				type: z.string().optional(),
				path: z.array(z.union([z.string(), z.number()])).optional(),
			}),
		)
		.optional(),
})

export const treesSchema = z.object({
	repository: z.record(
		z.string(),
		z.object({ entries: z.array(z.object({ name: z.string(), type: z.string(), oid: z.string() })) }),
	),
})

export const userSchema = z.object({ node_id: z.string() })

export const versionsSchema = z.array(z.object({ version: z.number(), builtAt: z.string() }))

export const buildFileSchema = z.object({ builtAt: z.iso.datetime({ offset: true }) })

export const messagesFileSchema = z.record(z.string(), z.string())

export const metaFileSchema = z.object({ descriptions: z.record(z.string(), z.string()).optional() })
