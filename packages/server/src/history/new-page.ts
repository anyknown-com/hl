import type { Head } from "../types"
import { authorId } from "./author-id"
import { catalogPaths } from "./catalog-paths"
import { fetchListing } from "./fetch-listing"
import { historyHead } from "./history-head"
import type { Run } from "./run"
import type { Page, PageInput } from "./types"

export async function newPage(run: Run, input: PageInput, head?: Head): Promise<Page | undefined> {
	const login = input.filter.author
	const author = login === undefined ? undefined : await authorId(run, login)

	if (login !== undefined && author === undefined) return undefined

	const paths = catalogPaths(run.env, (head ?? (await historyHead(run))).config)

	return { ...(await fetchListing(run, input, paths, author)), paths, records: [] }
}
