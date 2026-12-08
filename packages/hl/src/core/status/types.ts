import type { Lock } from "../translate/types"
import type { Problem, Project } from "../types"

export type Entry = {
	key: string
	description?: string
	messages: Record<string, string>
	missing: string[]
	stale: string[]
	problems: Problem[]
}

export type CatalogStatus = { entries: Entry[]; problems: Problem[] }

export type StatusRun = Project & {
	lock: Lock
	hashes: Map<string, string>
	problems: Map<string, Problem[]>
}
