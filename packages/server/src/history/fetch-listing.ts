import type { Env } from "../types"
import { historyGraphql } from "./history-graphql"
import { listedVariables } from "./listed-variables"
import { HISTORY_QUERY } from "./queries"
import { historySchema } from "./schemas"
import { toListed } from "./to-listed"
import type { Listing, Page } from "./types"

export async function fetchListing(env: Env, token: string, page: Page, author?: string): Promise<Listing> {
	const { start, after, first, path } = page
	const variables = { ...listedVariables(env, page.paths), start, after, first, path }
	const filter = author === undefined ? {} : { author: { id: author } }
	const found = await historyGraphql(token, HISTORY_QUERY, { ...variables, ...filter }, historySchema)
	const history = found.repository.object?.history

	if (history === undefined) return { commits: [], next: null }

	const { hasNextPage, endCursor } = history.pageInfo

	return { commits: history.nodes.map(toListed), next: hasNextPage ? endCursor : null }
}
