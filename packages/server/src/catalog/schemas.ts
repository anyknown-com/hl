import { z } from "zod"

const oid = z.object({ oid: z.string() })

export const headSchema = z.object({
	repository: z.object({
		ref: z.object({
			target: z.object({
				oid: z.string(),
				tree: oid,
				file: z.object({ oid: z.string(), object: z.object({ text: z.string() }) }),
			}),
		}),
	}),
})

export const pathsSchema = z.object({ repository: z.object({ catalog: oid, lock: oid.nullable() }) })

export const blobsSchema = z.object({
	repository: z.record(z.string(), z.object({ text: z.string(), isTruncated: z.boolean() })),
})
