import type { z } from "zod"
import type { Files } from "../types"
import { parseJson } from "./parse-json"

export function jsonFile<T extends z.ZodType>(
	files: Files,
	file: string,
	schema: T,
): z.output<T> | undefined {
	const text = files.get(file)

	return text === undefined ? undefined : parseJson(file, text, schema)
}
