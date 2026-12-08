import type { Answer, Batch } from "@anyknown/hl/core"
import { checkTranslation, sumUsage } from "@anyknown/hl/core"
import { addUsage } from "./add-usage"
import { NO_COUNTS } from "./constants"
import { mergedSlot } from "./merged-slot"
import { rejectedEntries } from "./rejected-entries"
import { retryRound } from "./retry-round"
import type { JobEntry, Jobs, Run } from "./types"

export async function finishRound(
	jobs: Jobs,
	id: string,
	run: Run,
	asked: Batch[],
	{ answers, errors }: { answers: Answer[]; errors: string[] },
): Promise<void> {
	const { store } = jobs
	const kind = run.phase === "poll" ? "batch" : "direct"
	const results = asked.map((batch, index) => checkTranslation(batch, answers[index].translation))
	const before = store.slots(id)

	run.pending.forEach((slot, index) => store.saveSlot(id, slot, mergedSlot(before[slot], results[index])))

	const slots = store.slots(id)
	const failing = run.pending.filter((_, index) => results[index].failed.size > 0)
	const succeeded = answers.filter(({ translation }) => translation !== null).length
	const counts = { ...NO_COUNTS, succeeded, errored: answers.length - succeeded }
	const ended: JobEntry[] = kind === "direct" ? [{ type: "status", status: "ended", counts }] : []

	store.update(id, (job) => ({
		...addUsage(job, sumUsage(answers.map(({ usage }) => usage)), kind),
		...(kind === "direct" ? { counts } : {}),
		translated: slots.reduce((sum, slot) => sum + slot.translated.length, 0),
		rejected: slots.reduce((sum, slot) => sum + slot.failed.length, 0),
	}))
	store.log(id, ...errors.map((error) => ({ type: "error", error }) as const), ...ended)
	store.log(id, ...rejectedEntries(results, run.round))

	if (run.round === 1 && failing.length > 0) return retryRound(jobs, id, run, failing)

	store.saveRun(id, { ...run, phase: "commit", nextAt: Date.now() })
}
