import type { z } from "zod"
import type { cursorSchema, historyFilterSchema, versionsSchema } from "./schemas"

export type Edit = { kind: "added" | "changed" | "removed"; before?: string; after?: string }

export type KeyChange = { key: string; description?: Edit; messages: Record<string, Edit> }

export type Author = { name: string; login?: string }

export type Commit = {
	sha: string
	url: string
	date: string
	message: string
	author: Author
	builtAt?: string
}

export type Listed = Commit & { catalog: string | null; parent: string | null }

export type Listing = { commits: Listed[]; next: string | null }

export type Recorded = Commit & { changes: KeyChange[]; skipped?: number }

export type Published = { version: number; exact: boolean }

export type HistoryEntry = Omit<Recorded, "builtAt"> & { published?: Published | null }

export type HistoryPage = { entries: HistoryEntry[]; cursor: string | null; scanned: number }

export type HistoryFilter = z.output<typeof historyFilterSchema>

export type Cursor = z.output<typeof cursorSchema>

export type Versions = z.output<typeof versionsSchema>

export type Paths = { catalog: string; build: string | undefined }

export type Page = {
	start: string
	after?: string
	first: number
	path: string
	author?: string
	paths: Paths
}

export type CatalogFile = { namespace: string; locale?: string }

export type FileVersions = { path: string; before?: string; after?: string }

export type ChangedFile = FileVersions

export type TreeEntry = { name: string; type: string; oid: string }

export type Walk = { pair: number; path: string; before: string | null; after: string | null }

export type Computed = Pick<Recorded, "changes" | "skipped">

export type KeyEdit = { key: string; locale?: string; edit: Edit }
