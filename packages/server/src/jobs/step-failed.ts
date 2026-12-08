import { MAX_POLL_MS, MAX_STEP_ERRORS } from "./constants"
import { endJob } from "./end-job"
import { errorMessage } from "./error-message"
import type { Jobs } from "./types"

export function stepFailed({ store }: Jobs, id: string, error: unknown): void {
	const run = store.run(id)
	const entry = { type: "error", error: errorMessage(error) } as const

	if (run === undefined) return

	if (run.errors + 1 < MAX_STEP_ERRORS) {
		store.log(id, entry)
		store.saveRun(id, {
			...run,
			errors: run.errors + 1,
			delay: Math.min(run.delay * 2, MAX_POLL_MS),
			nextAt: Date.now() + run.delay,
		})
	} else endJob(store, id, { status: "failed", error: entry.error }, entry)
}
