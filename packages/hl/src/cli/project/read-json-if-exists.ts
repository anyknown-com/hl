import { existsSync } from "node:fs"
import type { z } from "zod"
import { readJson } from "./read-json"

export function readJsonIfExists<T extends z.ZodType>(file: string, schema: T): z.output<T> | undefined {
	return existsSync(file) ? readJson(file, schema) : undefined
}
