import { HISTORY_PAGE } from "../history/constants"
import { fillPage } from "../history/fill-page"
import type { Run } from "../history/run"
import { WARM_PAGES } from "./constants"
import { recordedSince } from "./recorded-since"
import type { Walk } from "./types"

export async function warmPage(run: Run, walk: Walk): Promise<Walk | undefined> {
	const input = { start: walk.start, after: walk.after, first: HISTORY_PAGE, filter: {} }
	const page = (await fillPage(run, input))!

	if (page.records.length < page.commits.length) return walk
	if (page.next === null || walk.pages + 1 >= WARM_PAGES) return undefined
	if (!walk.backfill && !(await recordedSince(run, page, walk.since))) return undefined

	return { ...walk, after: page.next, pages: walk.pages + 1 }
}
