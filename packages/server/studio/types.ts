import type { Entry, Problem } from "@anyknown/hl/core"
import type { z } from "zod"
import type { bootSchema, studioFilterSchema } from "./schemas"

export type { Entry, Problem }

export type Boot = z.output<typeof bootSchema>

export type Filter = z.output<typeof studioFilterSchema>

export type Catalog = { commit: string; source: string; human: string[]; locales: string[]; entries: Entry[] }

export type Draft = Record<string, string>

export type Drafts = Record<string, Draft>

export type Flag = "missing" | "stale" | "errors"

export type Role = "source" | "written" | "translated"

export type View = { top: number; height: number; row: number }

export type KeyActions = { move: (step: number, focus: boolean) => void; open: () => void; close: () => void }

export type Progress = { missing: number; stale: number }

export type Part = { kind: "text" | "argument" | "syntax"; text: string; at: number }

export type IconName = "search" | "branch" | "commit" | "close" | "alert"

export type SaveAnswer =
	| { kind: "saved"; commit: string; url: string; translated: Record<string, number> }
	| { kind: "problems"; problems: Problem[] }
	| { kind: "conflict" | "refused" | "logged-out" | "unavailable" | "unreachable" }
	| { kind: "limited"; error?: string }
	| { kind: "failed"; status: number }
