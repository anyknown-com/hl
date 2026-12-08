import type { z } from "zod"

export function readStored<T>(key: string, schema: z.ZodType<T>): T {
	try {
		return schema.parse(JSON.parse(localStorage.getItem(key) ?? "null"))
	} catch {
		return schema.parse(null)
	}
}
