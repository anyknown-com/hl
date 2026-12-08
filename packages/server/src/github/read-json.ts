import type { z } from "zod"

export async function readJson<T extends z.ZodType>(response: Response, schema: T): Promise<z.output<T>> {
	if (!response.ok) throw new Error(`GitHub ${response.url}: HTTP ${response.status}`)

	return schema.parse(await response.json())
}
