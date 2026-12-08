import { sortProblems } from "../check/sort-problems"
import { runBatches } from "./run-batches"
import { saveResult } from "./save-result"
import { translateRun } from "./translate-run"
import { translateWithRetry } from "./translate-with-retry"
import type { TranslateInput, TranslateOutput } from "./types"

export async function translateProject(input: TranslateInput): Promise<TranslateOutput> {
	const run = await translateRun(input)
	const { results, usage } = await translateWithRetry(input.ask, runBatches(run, input.locales))
	const problems = results.flatMap((result) => saveResult(run, result))

	return { files: run.written, problems: sortProblems(problems), usage }
}
