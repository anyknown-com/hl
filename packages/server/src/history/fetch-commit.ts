import { historyGraphql } from "./history-graphql"
import { listedVariables } from "./listed-variables"
import { COMMIT_QUERY } from "./queries"
import { commitSchema } from "./schemas"
import { toListed } from "./to-listed"
import type { Run } from "./run"
import type { Listed, Paths } from "./types"

export async function fetchCommit(run: Run, paths: Paths, sha: string): Promise<Listed | undefined> {
	const variables = { ...listedVariables(run.env, paths), sha }
	const token = await run.token()

	run.budget.spend()

	const { object } = (await historyGraphql(token, COMMIT_QUERY, variables, commitSchema)).repository

	return object === null ? undefined : toListed(object)
}
