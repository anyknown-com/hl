import { Budget } from "./budget"
import { BudgetSpent } from "./budget-spent"
import { computeChanges } from "./compute-changes"
import { COMMIT_CALLS } from "./constants"
import { toRecorded } from "./to-recorded"
import type { Run } from "./run"
import type { Computed, Listed, Recorded } from "./types"

export async function computeRecord(run: Run, key: string, commit: Listed): Promise<Recorded> {
	run.budget.spend()

	const own = { ...run, budget: new Budget(COMMIT_CALLS, run.budget) }

	const tooLarge = (error: unknown): Computed => {
		if (error instanceof BudgetSpent && error.budget === own.budget) return { changes: [], tooLarge: true }

		throw error
	}

	const record = toRecorded(commit, await computeChanges(own, commit).catch(tooLarge))

	await run.env.STUDIO_BUCKET.put(key, JSON.stringify(record), { onlyIf: { etagDoesNotMatch: "*" } })

	return record
}
