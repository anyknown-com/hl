import { messagesFileSchema, metaFileSchema } from "./schemas"
import type { CatalogFile } from "./types"

export function readTexts({ locale }: CatalogFile, text: string | undefined): Record<string, string> {
	try {
		const value: unknown = JSON.parse(text ?? "{}")

		if (locale !== undefined) return messagesFileSchema.catch({}).parse(value)

		return metaFileSchema.catch({}).parse(value).descriptions ?? {}
	} catch {
		return {}
	}
}
