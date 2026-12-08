import { historyGraphql } from "./history-graphql"
import { historyPath } from "./history-path"
import { listedVariables } from "./listed-variables"
import { HISTORY_QUERY } from "./queries"
import { historySchema } from "./schemas"
import { toListed } from "./to-listed"
import type { Run } from "./run"
import type { Listing, PageInput, Paths } from "./types"

export async function fetchListing(
	run: Run,
	input: PageInput,
	paths: Paths,
	author?: string,
): Promise<Listing> {
	const { start, after, first, filter } = input
	const path = historyPath(paths.catalog, filter)
	const variables = { ...listedVariables(run.env, paths), start, after: after || undefined, first, path }
	const by = author === undefined ? {} : { author: { id: author } }
	const token = await run.token()

	run.budget.spend()

	const found = await historyGraphql(token, HISTORY_QUERY, { ...variables, ...by }, historySchema)
	const history = found.repository.object?.history

	if (history === undefined) return { commits: [], next: null }

	const { hasNextPage, endCursor } = history.pageInfo

	return { commits: history.nodes.map(toListed), next: hasNextPage ? endCursor : null }
}
