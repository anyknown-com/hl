import type { JobStore } from "./job-store"

export function nextRunAt(store: JobStore): number | undefined {
	const times = store.runs().map(([, { nextAt }]) => nextAt)

	return times.length === 0 ? undefined : Math.min(...times)
}
