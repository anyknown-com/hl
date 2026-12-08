import type { z } from "zod"
import type { Project } from "../types"
import type { glossarySchema, lockSchema, translationSchema } from "./schemas"

export type Lock = z.output<typeof lockSchema>

export type Glossary = z.output<typeof glossarySchema>

export type Translation = z.output<typeof translationSchema>

export type BatchMessage = {
	key: string
	versions: Record<string, string | undefined>
	description?: string
	rejected?: string
}

export type Batch = {
	targetLocale: string
	targetPluralCategories: string[]
	sourceLocale: string
	namespace: string
	glossary: Record<string, string>
	messages: BatchMessage[]
}

export type ModelClient = (batch: Batch) => Promise<Translation | null>

export type BatchResult = { translated: Map<string, string>; failed: Map<string, string> }

export type TranslateRun = Project & { lock: Lock; lockFile: string; ask: ModelClient }
