import type { Entry, Problem } from "@anyknown/hl/core"
import type { z } from "zod"
import type { Filter } from "../src/catalog/types"
import type { bootSchema } from "./schemas"

export type { Entry, Filter, Problem }

export type Boot = z.output<typeof bootSchema>

export type Catalog = { commit: string; source: string; human: string[]; locales: string[]; entries: Entry[] }

export type Draft = Record<string, string>

export type Drafts = Record<string, Draft>

export type Flag = "missing" | "stale" | "errors"

export type Role = "source" | "written" | "translated"

export type View = { top: number; height: number; row: number }

export type SaveAnswer =
	| { kind: "saved"; commit: string; url: string; translated: Record<string, number> }
	| { kind: "problems"; problems: Problem[] }
	| { kind: "conflict" | "refused" | "logged-out" | "unavailable" | "unreachable" }
	| { kind: "failed"; status: number }
