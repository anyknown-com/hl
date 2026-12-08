import { splitKey } from "../project/split-key"
import { chunk } from "./chunk"
import { BATCH_SIZE } from "./constants"
import { namespaceBatch } from "./namespace-batch"
import { sourceHash } from "./source-hash"
import type { Batch, Glossary, TranslateRun } from "./types"

export function pendingBatches(run: TranslateRun, glossary: Glossary, locale: string): Batch[] {
	const { config, catalog, lock } = run
	const target = catalog.messages.get(locale)!

	const stale = [...catalog.messages.get(config.source)!.keys()].filter(
		(key) => !target.has(key) || lock[locale]?.[key] !== sourceHash(catalog, config.human, key),
	)

	const namespaces = [...new Set(stale.map((key) => splitKey(key)[0]))]

	return namespaces.flatMap((namespace) => {
		const keys = stale.filter((key) => splitKey(key)[0] === namespace)

		return chunk(keys, BATCH_SIZE).map((part) => namespaceBatch(run, glossary, locale, namespace, part))
	})
}
