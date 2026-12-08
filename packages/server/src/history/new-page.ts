import { authorId } from "./author-id"
import { catalogPaths } from "./catalog-paths"
import { fetchListing } from "./fetch-listing"
import type { Run } from "./run"
import type { Page, PageInput } from "./types"

export async function newPage(run: Run, input: PageInput): Promise<Page | undefined> {
	const login = input.filter.author
	const author = login === undefined ? undefined : await authorId(run, login)

	if (login !== undefined && author === undefined) return undefined

	const paths = catalogPaths(run.env, (await run.head()).config)

	return { ...(await fetchListing(run, input, paths, author)), paths, records: [] }
}
