import type { Env } from "../types"
import { fillPage } from "./fill-page"
import { historyHead } from "./history-head"
import { pageAnswer } from "./page-answer"
import { readVersions } from "./read-versions"
import { startRun } from "./start-run"
import type { Cursor, HistoryFilter, HistoryPage } from "./types"

export async function readHistory(
	env: Env,
	filter: HistoryFilter,
	first: number,
	cursor?: Cursor,
): Promise<HistoryPage> {
	const run = startRun(env)
	const head = cursor === undefined ? await historyHead(run) : undefined
	const input = { start: cursor?.start ?? head!.commit, after: cursor?.after ?? "", first, filter }
	const versions = await readVersions(run)
	const page = await fillPage(run, input, head)

	if (page === undefined) return { entries: [], cursor: null, scanned: 0, remaining: 0 }

	return pageAnswer(input, page, versions, cursor)
}
