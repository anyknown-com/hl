import { checkTranslation } from "./check-translation"
import { sumUsage } from "./sum-usage"
import type { Batch, ModelClient, Translated } from "./types"

export async function translateBatches(ask: ModelClient, batches: Batch[]): Promise<Translated> {
	const answers = batches.length === 0 ? [] : await ask(batches)

	return {
		results: batches.map((batch, index) => checkTranslation(batch, answers[index].translation)),
		usage: sumUsage(answers.map(({ usage }) => usage)),
	}
}
