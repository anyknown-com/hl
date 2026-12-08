import { BudgetSpent } from "./budget-spent"
import { computeChanges } from "./compute-changes"
import { toRecorded } from "./to-recorded"
import type { Run } from "./run"
import type { Computed, Listed, Recorded } from "./types"

export async function computeRecord(
	run: Run,
	key: string,
	commit: Listed,
	lastTry: boolean,
): Promise<Recorded> {
	run.budget.spend()

	const tooLarge = (error: unknown): Computed => {
		if (lastTry && error instanceof BudgetSpent) return { changes: [], tooLarge: true }

		throw error
	}

	const record = toRecorded(commit, await computeChanges(run, commit).catch(tooLarge))

	await run.env.STUDIO_BUCKET.put(key, JSON.stringify(record), { onlyIf: { etagDoesNotMatch: "*" } })

	return record
}
