import type { JobStore } from "./job-store"
import type { Job, JobEntry } from "./types"

export function endJob(store: JobStore, id: string, change: Partial<Job>, ...entries: JobEntry[]): Job {
	const job = store.update(id, () => ({ ...change, endedAt: Date.now() }))

	store.log(id, ...entries)
	store.endRun(id)

	return job
}
