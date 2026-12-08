import type { z } from "zod"
import type { eventSchema, foundSchema, jobSchema, previewSchema } from "./schemas"

export type Job = z.output<typeof jobSchema>

export type JobEvent = z.output<typeof eventSchema>

export type Found = z.output<typeof foundSchema>

export type Preview = z.output<typeof previewSchema>["preview"]

export type Counts = Job["counts"]

export type RunRequest = { locales: string[]; namespaces: string[] }

export type Refused = { kind: "refused"; error: string; job?: Job }

export type PreviewAnswer = { kind: "preview"; preview: Preview } | Refused

export type StartAnswer = { kind: "started"; job: Job } | Refused

export type Loaded<T> = { kind: "loaded"; value: T } | { kind: "failed"; status: number }

export type RunStage =
	| { kind: "choosing" }
	| { kind: "waiting"; preview?: Preview }
	| { kind: "preview"; preview: Preview }
	| Refused
