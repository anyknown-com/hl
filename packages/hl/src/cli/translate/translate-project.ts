import { dirname, join } from "node:path"
import { GLOSSARY, META_DIR } from "../constants"
import { loadConfig } from "../project/load-config"
import { readCatalog } from "../project/read-catalog"
import { readJsonIfExists } from "../project/read-json-if-exists"
import { LOCK_FILE, PARALLEL_REQUESTS } from "./constants"
import { limitConcurrency } from "./limit-concurrency"
import { pendingBatches } from "./pending-batches"
import { glossarySchema, lockSchema } from "./schemas"
import { targetLocales } from "./target-locales"
import { translateAndSave } from "./translate-and-save"
import type { Lock, ModelClient, TranslateRun } from "./types"

export async function translateProject(configFile: string, only: string[], ask: ModelClient): Promise<void> {
	const config = loadConfig(configFile)
	const catalog = readCatalog(config)
	const lockFile = join(dirname(configFile), LOCK_FILE)
	const lock: Lock = readJsonIfExists(lockFile, lockSchema) ?? {}
	const glossary = readJsonIfExists(join(config.catalog, META_DIR, `${GLOSSARY}.json`), glossarySchema) ?? {}
	const run: TranslateRun = { config, catalog, lock, lockFile, ask: limitConcurrency(ask, PARALLEL_REQUESTS) }
	const batches = targetLocales(config, only).flatMap((locale) => pendingBatches(run, glossary, locale))
	const problems = (await Promise.all(batches.map((batch) => translateAndSave(run, batch)))).flat()

	if (problems.length === 0) return

	process.stdout.write(`${problems.toSorted().join("\n")}\n`)
	process.exitCode = 1
}
