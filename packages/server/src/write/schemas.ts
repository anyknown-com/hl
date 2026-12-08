import { z } from "zod"

export const shaSchema = z.object({ sha: z.string() })

export const authorSchema = z.object({ id: z.number(), login: z.string(), name: z.string().nullable() })

export const oidsSchema = z.object({
	repository: z.record(z.string(), z.object({ oid: z.string() }).nullable()),
})
