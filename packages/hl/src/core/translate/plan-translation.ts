import { readCatalog } from "../project/read-catalog"
import { splitKey } from "../project/split-key"
import { runBatches } from "./run-batches"
import { translateRun } from "./translate-run"
import type { Batch, PlanInput } from "./types"

export async function planTranslation({ config, files, locales, namespaces }: PlanInput): Promise<Batch[]> {
	const source = [...readCatalog(config, files).messages.get(config.source)!.keys()]
	const keys = namespaces?.length ? source.filter((key) => namespaces.includes(splitKey(key)[0])) : undefined

	return runBatches(await translateRun({ config, files, keys }), locales)
}
