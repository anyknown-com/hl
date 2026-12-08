import type { Env } from "../types"
import { fillPage } from "./fill-page"
import { pageAnswer } from "./page-answer"
import { readVersions } from "./read-versions"
import { signCursor } from "./sign-cursor"
import { startRun } from "./start-run"
import type { Cursor, HistoryPage, HistoryQuery } from "./types"

export async function readHistory(
	env: Env,
	reader: string,
	query: HistoryQuery,
	cursor?: Cursor,
): Promise<HistoryPage> {
	const run = startRun(env, reader)
	const start = cursor?.start ?? (await run.head()).commit
	const input = { ...query, start, after: cursor?.after ?? "" }
	const versions = await readVersions(run)
	const page = await fillPage(run, input)

	if (page === undefined) return { entries: [], cursor: null, scanned: 0, remaining: 0 }

	const { next, ...answer } = pageAnswer(input, page, versions, cursor)

	return { ...answer, cursor: next === null ? null : await signCursor(env, query, next) }
}
