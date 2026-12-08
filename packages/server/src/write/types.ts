import type { Answer, Batch, Config, Problem } from "@anyknown/hl/core"
import type { Env } from "../types"
import type { UserQuota } from "./user-quota"

export type Change =
	| { kind: "set"; messages: Record<string, Record<string, string>> }
	| { kind: "remove"; keys: string[] }

export type Author = { id: number; login: string; name: string; email: string }

export type SaveStep =
	| { step: "checking" | "building" | "committing" }
	| { step: "translating"; locales: number; messages: number; job: string }

export type Recorder = {
	start: (translated: Translated) => string
	answered: (batches: Batch[], answers: Answer[]) => void
}

export type Write = {
	env: Env
	token: string
	author: Author
	builtAt: string
	message: string
	onStep?: (step: SaveStep) => void
}

export type ChangeWrite = Write & { change: Change; quota: UserQuota; job: Recorder }

export type Base = {
	commit: string
	tree: string
	config: Config
	owned: Map<string, string | undefined>
	fingerprint: string
}

export type Project = { files: Map<string, string>; outputs: string[] }

export type TreeEntry = { path: string; mode: "100644"; type: "blob" } & ({ content: string } | { sha: null })

export type Translated = Record<string, number>

export type Built = { status: "built"; entries: TreeEntry[]; translated: Translated }

export type Refused = { status: "problems"; problems: Problem[] }

export type Limited = { status: "limited"; error: string }

export type DailyTranslations = { day: string; translations: number }

export type Usage = DailyTranslations & { writes: number[]; plans: number[] }

export type RateWindow = { field: "writes" | "plans"; limit: number; ms: number; done: string }

export type Committed = { status: "committed"; commit: string; url: string; translated: Translated }

export type WriteResult = Committed | Refused | Limited | { status: "conflict" } | { status: "forbidden" }

export type JobLink = { id: string; cost: number }

export type Written = WriteResult & { job?: JobLink }

export type BuildOn = (base: Base, project: Project) => Promise<Built | Refused | Limited>
