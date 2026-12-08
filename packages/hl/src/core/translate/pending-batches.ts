import { splitKey } from "../project/split-key"
import { chunk } from "./chunk"
import { BATCH_SIZE } from "./constants"
import { namespaceBatch } from "./namespace-batch"
import type { Batch, TranslateRun } from "./types"

export function pendingBatches(run: TranslateRun, locale: string): Batch[] {
	const { config, catalog, lock } = run
	const target = catalog.messages.get(locale)!

	const asked = [...catalog.messages.get(config.source)!.keys()].filter((key) => run.keys?.has(key) ?? true)

	const stale = asked.filter((key) => !target.has(key) || lock[locale]?.[key] !== run.hashes.get(key))

	const namespaces = [...new Set(stale.map((key) => splitKey(key)[0]))]

	return namespaces.flatMap((namespace) => {
		const keys = stale.filter((key) => splitKey(key)[0] === namespace)

		return chunk(keys, BATCH_SIZE).map((part) => namespaceBatch(run, locale, namespace, part))
	})
}
