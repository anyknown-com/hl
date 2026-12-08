import type { z } from "zod"
import type { Problem, Project, ProjectInput } from "../types"
import type { glossarySchema, lockSchema, styleSchema, translationSchema } from "./schemas"

export type Lock = z.output<typeof lockSchema>

export type Glossary = z.output<typeof glossarySchema>

export type Styles = z.output<typeof styleSchema>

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
	style?: string
	messages: BatchMessage[]
}

export type ModelClient = (batch: Batch) => Promise<Translation | null>

export type BatchResult = { translated: Map<string, string>; failed: Map<string, string> }

export type SavedBatch = { file: string; translated: number; files: Map<string, string> }

export type TranslateInput = ProjectInput & {
	ask: ModelClient
	locales?: string[]
	onSave?: (saved: SavedBatch) => void
}

export type TranslateOutput = { files: Map<string, string>; problems: Problem[] }

export type TranslateRun = Project & {
	lock: Lock
	glossary: Glossary
	styles: Styles
	hashes: Map<string, string>
	ask: ModelClient
	written: Map<string, string>
	onSave?: (saved: SavedBatch) => void
}
