import type { Counts, Job } from "./types"

export const JOBS_PATH = "/studio/jobs"

export const POLL_MS = 3000

export const STATUS_LABELS: Record<Job["status"], string> = {
	running: "Running",
	done: "Done",
	failed: "Failed",
	canceled: "Canceled",
}

export const COUNT_LABELS: Record<keyof Counts, string> = {
	succeeded: "succeeded",
	errored: "errored",
	canceled: "canceled",
	expired: "expired",
	processing: "processing",
}

export const BATCH_STATUS: Record<string, string> = {
	in_progress: "Checked the batch",
	canceling: "Canceling the batch",
	ended: "Requests ended",
}
