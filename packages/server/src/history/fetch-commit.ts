import type { Env } from "../types"
import { historyGraphql } from "./history-graphql"
import { listedVariables } from "./listed-variables"
import { COMMIT_QUERY } from "./queries"
import { commitSchema } from "./schemas"
import { toListed } from "./to-listed"
import type { Listed, Paths } from "./types"

export async function fetchCommit(
	env: Env,
	token: string,
	paths: Paths,
	sha: string,
): Promise<Listed | undefined> {
	const variables = { ...listedVariables(env, paths), sha }
	const { object } = (await historyGraphql(token, COMMIT_QUERY, variables, commitSchema)).repository

	return object === null ? undefined : toListed(object)
}
