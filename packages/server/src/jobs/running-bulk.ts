import type { JobStore } from "./job-store"
import type { Busy } from "./types"

export function runningBulk(store: JobStore): Busy | undefined {
	const job = store.list().find(({ origin, status }) => origin === "bulk" && status === "running")

	return job === undefined ? undefined : { status: "busy", job }
}
