import { chunks } from "./chunks"
import { PARALLEL_COMMITS } from "./constants"
import { recordOf } from "./record-of"
import type { Run } from "./run"
import { settledPrefix } from "./settled-prefix"
import type { Page, Recorded } from "./types"

export async function readRecords(run: Run, page: Page): Promise<Recorded[]> {
	const records = [...page.records]
	const [first, ...rest] = page.commits.slice(records.length)
	const windows = first === undefined ? [] : [[first], ...chunks(rest, PARALLEL_COMMITS)]

	for (const window of windows) {
		const reads = window.map((commit) => recordOf(run, page.paths.catalog, commit))
		// oxlint-disable-next-line no-await-in-loop
		const done = settledPrefix(await Promise.allSettled(reads))

		records.push(...done)

		if (done.length < window.length) break
	}

	return records
}
