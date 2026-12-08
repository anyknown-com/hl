import { BudgetSpent } from "./budget-spent"
import type { Recorded } from "./types"

export function settledPrefix(results: PromiseSettledResult<Recorded>[]): Recorded[] {
	const reasons = results.flatMap((result) => (result.status === "rejected" ? [result.reason] : []))
	const broken = reasons.find((reason) => !(reason instanceof BudgetSpent))
	const failed = results.findIndex(({ status }) => status === "rejected")

	if (broken !== undefined) throw broken

	return results
		.slice(0, failed < 0 ? undefined : failed)
		.map((result) => (result as PromiseFulfilledResult<Recorded>).value)
}
