import { z } from "zod"

export function parseJson<T extends z.ZodType>(file: string, text: string, schema: T): z.output<T> {
	try {
		return schema.parse(JSON.parse(text))
	} catch (error) {
		const reason = error instanceof z.ZodError ? z.prettifyError(error) : String(error)

		throw new Error(`${file}: ${reason}`, { cause: error })
	}
}
