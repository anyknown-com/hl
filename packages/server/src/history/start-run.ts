import { appToken } from "../github"
import type { Env } from "../types"
import { Budget } from "./budget"
import { HISTORY_BUDGET, TOKEN_CALLS } from "./constants"
import type { Run } from "./run"

export function startRun(env: Env): Run {
	const budget = new Budget(HISTORY_BUDGET)
	let token: Promise<string> | undefined

	const first = () => {
		budget.spend(TOKEN_CALLS)

		return appToken(env)
	}

	return { env, budget, token: () => (token ??= first()) }
}
