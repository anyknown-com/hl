import { sortProblems } from "../check/sort-problems"
import { GLOSSARY, META_DIR, STYLE } from "../constants"
import { joinPath } from "../path/join-path"
import { jsonFile } from "../project/json-file"
import { readCatalog } from "../project/read-catalog"
import { LOCK_FILE } from "./constants"
import { pendingBatches } from "./pending-batches"
import { saveResult } from "./save-result"
import { glossarySchema, lockSchema, styleSchema } from "./schemas"
import { sourceHashes } from "./source-hashes"
import { targetLocales } from "./target-locales"
import { translateWithRetry } from "./translate-with-retry"
import type { TranslateInput, TranslateOutput, TranslateRun } from "./types"

export async function translateProject(input: TranslateInput): Promise<TranslateOutput> {
	const { config, files } = input
	const catalog = readCatalog(config, files)
	const meta = (name: string) => joinPath(config.catalog, META_DIR, `${name}.json`)

	const run: TranslateRun = {
		config,
		catalog,
		lock: jsonFile(files, LOCK_FILE, lockSchema) ?? {},
		glossary: jsonFile(files, meta(GLOSSARY), glossarySchema) ?? {},
		styles: jsonFile(files, meta(STYLE), styleSchema) ?? {},
		hashes: await sourceHashes({ config, catalog }),
		keys: input.keys === undefined ? undefined : new Set(input.keys),
		written: new Map(),
		onSave: input.onSave,
	}

	const batches = targetLocales(config, input.locales ?? []).flatMap((locale) => pendingBatches(run, locale))
	const { results, usage } = await translateWithRetry(input.ask, batches)
	const problems = results.flatMap((result) => saveResult(run, result))

	return { files: run.written, problems: sortProblems(problems), usage }
}
