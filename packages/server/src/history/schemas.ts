import { z } from "zod"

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

export const cursorSchema = z
	.string()
	.regex(/^[\da-f]{40}\.\d+\./)
	.transform((cursor) => {
		const [start, offset] = cursor.split(".", 2)

		return { start, offset: Number(offset), after: cursor.slice(start.length + offset.length + 2) }
	})

export const historyQuerySchema = historyFilterSchema.extend({ cursor: cursorSchema.optional() })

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
