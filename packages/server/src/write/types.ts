import type { Config, Problem } from "@anyknown/hl/core"
import type { Env } from "../types"

export type Change =
	| { kind: "set"; messages: Record<string, Record<string, string>> }
	| { kind: "remove"; keys: string[] }

export type Author = { name: string; email: string }

export type Write = { env: Env; token: string; author: Author; change: Change; builtAt: string }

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

export type Committed = { status: "committed"; commit: string; url: string; translated: Translated }

export type WriteResult = Committed | Refused | { status: "conflict" } | { status: "forbidden" }
