import type { Batch, Problem, Usage } from "@anyknown/hl/core"
import type { z } from "zod"
import type { Env } from "../types"
import type { Author, Limited } from "../write/types"
import type { JobStore } from "./job-store"
import type { jobRequestSchema } from "./schemas"

export type JobKind = "direct" | "batch"

export type JobStatus = "running" | "done" | "failed" | "canceled"

export type RequestCounts = {
	processing: number
	succeeded: number
	errored: number
	canceled: number
	expired: number
}

export type Job = {
	id: string
	kind: JobKind
	origin: "save" | "bulk"
	by: string
	createdAt: number
	updatedAt: number
	endedAt?: number
	status: JobStatus
	locales: string[]
	namespaces: string[]
	messages: number
	translated: number
	rejected: number
	requests: number
	counts: RequestCounts
	batchId?: string
	usage: Usage
	cost: number
	estimate?: number
	commit?: string
	url?: string
	error?: string
}

export type JobEntry =
	| { type: "started"; messages: number; locales: string[]; requests?: number }
	| { type: "submitted"; batchId: string; requests: number }
	| { type: "status"; status: string; counts: RequestCounts }
	| { type: "rejected"; round: number; locale: string; key: string; reason: string }
	| { type: "retry"; kind: JobKind; requests: number; messages: number; batchId?: string }
	| { type: "skipped"; locale: string; key: string; reason: string }
	| { type: "committed"; commit: string; url: string; translated: number }
	| { type: "unchanged" }
	| { type: "problems"; problems: Problem[] }
	| { type: "canceled"; by: string }
	| { type: "error"; error: string }

export type JobEvent = JobEntry & { at: number }

export type JobRequest = z.output<typeof jobRequestSchema>

export type Preview = {
	locales: string[]
	namespaces: string[]
	messages: number
	requests: number
	kind: JobKind
	estimate: number
	left: number
}

export type Invalid = { status: "invalid"; error: string }

export type Busy = { status: "busy"; job: Job }

export type PreviewResult = ({ status: "preview" } & Preview) | Limited | Invalid | Busy

export type StartResult = { status: "started"; job: Job } | Limited | Invalid | Busy

export type Forbidden = { status: "forbidden"; error: string }

export type CancelResult = { status: "canceled"; job: Job } | { status: "missing" } | Invalid | Forbidden

export type Plan = { status: "planned"; batches: Batch[]; locales: string[]; namespaces: string[] }

export type Planned = Plan | Invalid

export type Slot = { batch: Batch; translated: [string, string][]; failed: [string, string][] }

export type Phase = "ask" | "poll" | "commit"

export type Run = {
	author: Author
	phase: Phase
	round: number
	pending: number[]
	batchId?: string
	batchStatus?: string
	delay: number
	nextAt: number
	errors: number
}

export type Jobs = {
	env: Env
	kv: SyncKvStorage
	store: JobStore
	inTurn: <T>(task: () => Promise<T>) => Promise<T>
}
