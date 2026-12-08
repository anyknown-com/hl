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

export type Usage = { input: number; cacheWrite: number; cacheRead: number; output: number }

export type Answer = { translation: Translation | null; usage: Usage }

export type ModelClient = (batches: Batch[]) => Promise<Answer[]>

export type BatchResult = { batch: Batch; translated: Map<string, string>; failed: Map<string, string> }

export type Translated = { results: BatchResult[]; usage: Usage }

export type SavedBatch = { file: string; locale: string; translated: number; files: Map<string, string> }

export type RunInput = ProjectInput & { keys?: string[]; onSave?: (saved: SavedBatch) => void }

export type TranslateInput = RunInput & { ask: ModelClient; locales?: string[] }

export type PlanInput = ProjectInput & { locales?: string[]; namespaces?: string[] }

export type ApplyInput = ProjectInput & { results: BatchResult[] }

export type Applied = {
	files: Map<string, string>
	translated: Record<string, number>
	skipped: { locale: string; key: string; reason: string }[]
}

export type TranslateOutput = { files: Map<string, string>; problems: Problem[]; usage: Usage }

export type TranslateRun = Project & {
	lock: Lock
	glossary: Glossary
	styles: Styles
	hashes: Map<string, string>
	keys?: Set<string>
	written: Map<string, string>
	onSave?: (saved: SavedBatch) => void
}
