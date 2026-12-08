import { appToken } from "../github"
import type { Env, Head } from "../types"
import { Budget } from "./budget"
import { HISTORY_BUDGET, LIMIT_CALLS, TOKEN_CALLS } from "./constants"
import { historyHead } from "./history-head"
import { HistoryLimited } from "./history-limited"
import type { Run } from "./run"

export function startRun(env: Env, reader?: string): Run {
	const budget = new Budget(HISTORY_BUDGET)
	let token: Promise<string> | undefined
	let head: Promise<Head> | undefined

	const limited = async () =>
		reader !== undefined && !(await env.HISTORY_LIMIT.limit({ key: reader })).success

	const first = async () => {
		budget.spend(reader === undefined ? TOKEN_CALLS : TOKEN_CALLS + LIMIT_CALLS)

		if (await limited()) throw new HistoryLimited()

		return appToken(env)
	}

	const run: Run = {
		env,
		budget,
		token: () => (token ??= first()),
		head: () => (head ??= historyHead(run)),
	}

	return run
}
