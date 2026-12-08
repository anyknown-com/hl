import { z } from "zod"

export const jobRequestSchema = z.strictObject({
	locales: z.array(z.string()).default([]),
	namespaces: z.array(z.string()).default([]),
})
