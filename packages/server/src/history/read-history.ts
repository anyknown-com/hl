import type { Env } from "../types"
import { historyHead } from "./history-head"
import { newPage } from "./new-page"
import { pageAnswer } from "./page-answer"
import { pageKey } from "./page-key"
import { readObject } from "./read-object"
import { readRecords } from "./read-records"
import { readVersions } from "./read-versions"
import { startRun } from "./start-run"
import type { Cursor, HistoryFilter, HistoryPage, Page } from "./types"

export async function readHistory(
	env: Env,
	filter: HistoryFilter,
	first: number,
	cursor?: Cursor,
): Promise<HistoryPage> {
	const run = startRun(env)
	const head = cursor === undefined ? await historyHead(run) : undefined
	const input = { start: cursor?.start ?? head!.commit, after: cursor?.after ?? "", first, filter }
	const key = await pageKey(run, input)
	const stored = await readObject<Page>(run, key)
	const page = stored ?? (await newPage(run, input, head))

	if (page === undefined) return { entries: [], cursor: null, scanned: 0, remaining: 0 }

	const versions = await readVersions(run)

	run.budget.spend()

	const records = await readRecords(run, page, stored !== undefined)

	if (stored === undefined || records.length > page.records.length)
		await env.STUDIO_BUCKET.put(key, JSON.stringify({ ...page, records }))

	return pageAnswer(input, page, records, versions, cursor)
}
