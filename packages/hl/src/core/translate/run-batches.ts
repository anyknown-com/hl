import { pendingBatches } from "./pending-batches"
import { targetLocales } from "./target-locales"
import type { Batch, TranslateRun } from "./types"

export function runBatches(run: TranslateRun, locales: string[] = []): Batch[] {
	return targetLocales(run.config, locales).flatMap((locale) => pendingBatches(run, locale))
}
