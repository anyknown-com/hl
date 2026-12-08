import { readFileSync } from "node:fs"
import { relative } from "node:path"
import { z } from "zod"

export function readJson<T extends z.ZodType>(file: string, schema: T): z.output<T> {
	try {
		return schema.parse(JSON.parse(readFileSync(file, "utf8")))
	} catch (error) {
		const reason = error instanceof z.ZodError ? z.prettifyError(error) : String(error)

		throw new Error(`${relative(process.cwd(), file)}: ${reason}`, { cause: error })
	}
}
