import { currentHead } from "../catalog"
import type { Env } from "../types"
import { catalogPaths } from "./catalog-paths"
import { historyEntry } from "./history-entry"
import { historyPath } from "./history-path"
import { listCommits } from "./list-commits"
import { readVersions } from "./read-versions"
import { recordCommits } from "./record-commits"
import type { Cursor, HistoryFilter, HistoryPage } from "./types"

export async function readHistory(
	env: Env,
	filter: HistoryFilter,
	first: number,
	cursor?: Cursor,
): Promise<HistoryPage> {
	const head = await currentHead(env)
	const paths = catalogPaths(env, head.config)
	const start = cursor?.start ?? head.commit
	const path = historyPath(paths.catalog, filter)

	const listing = await listCommits(env, {
		start,
		after: cursor?.after,
		first,
		path,
		author: filter.author,
		paths,
	})

	if (listing === undefined) return { entries: [], cursor: null, scanned: 0 }

	const [records, versions] = await Promise.all([
		recordCommits(env, paths.catalog, listing.commits),
		readVersions(env),
	])

	const narrowed = filter.key !== undefined || filter.locale !== undefined
	const entries = records.map((record) => historyEntry(record, versions, filter))

	return {
		entries: narrowed ? entries.filter(({ changes }) => changes.length > 0) : entries,
		cursor: listing.next === null ? null : `${start}:${listing.next}`,
		scanned: records.length,
	}
}
