import { z } from "zod"

export const bootSchema = z.object({ login: z.string(), access: z.enum(["read", "write"]), repo: z.string() })

export const savedSchema = z.object({
	commit: z.string(),
	url: z.string(),
	translated: z.record(z.string(), z.number()),
})

export const problemsSchema = z.object({
	problems: z.array(z.object({ file: z.string(), key: z.string(), issue: z.string() })),
})
