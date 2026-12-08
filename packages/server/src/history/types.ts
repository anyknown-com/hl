import type { z } from "zod"
import type { historyFilterSchema, versionsSchema } from "./schemas"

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

export type Recorded = Commit & { changes: KeyChange[]; tooLarge?: true }

export type Published = { version: number; exact: boolean }

export type HistoryEntry = Omit<Recorded, "builtAt"> & { published?: Published | null }

export type HistoryPage = {
	entries: HistoryEntry[]
	cursor: string | null
	scanned: number
	remaining: number
}

export type HistoryFilter = z.output<typeof historyFilterSchema>

export type Cursor = { start: string; offset: number; after: string }

export type HistoryQuery = { filter: HistoryFilter; first: number }

export type Versions = z.output<typeof versionsSchema>

export type Paths = { catalog: string; build: string | undefined }

export type Listing = { commits: Listed[]; next: string | null }

export type Page = Listing & { paths: Paths; records: Recorded[] }

export type PageInput = { start: string; after: string; first: number; filter: HistoryFilter }

export type CatalogFile = { namespace: string; locale?: string }

export type FileVersions = { path: string; before?: string; after?: string }

export type ChangedFile = FileVersions

export type TreeEntry = { name: string; type: string; oid: string }

export type Walk = { pair: number; path: string; before: string | null; after: string | null }

export type Computed = Pick<Recorded, "changes" | "tooLarge">

export type KeyEdit = { key: string; locale?: string; edit: Edit }
