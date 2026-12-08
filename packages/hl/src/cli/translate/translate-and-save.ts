import { relative } from "node:path"
import { problemAt } from "../check/problem-at"
import { sourceHash } from "./source-hash"
import { translateWithRetry } from "./translate-with-retry"
import type { Batch, TranslateRun } from "./types"
import { writeLock } from "./write-lock"
import { writeNamespace } from "./write-namespace"

export async function translateAndSave(run: TranslateRun, batch: Batch): Promise<string[]> {
	const { config, catalog, lock } = run
	const { targetLocale: locale, namespace } = batch
	const result = await translateWithRetry(run.ask, batch)
	const fullKey = (key: string) => `${namespace}.${key}`

	const problems = [...result.failed].map(([key, problem]) =>
		problemAt(config.catalog, locale, fullKey(key), problem),
	)

	if (result.translated.size === 0) return problems

	lock[locale] ??= {}

	for (const [key, message] of result.translated) {
		catalog.messages.get(locale)!.set(fullKey(key), message)
		lock[locale][fullKey(key)] = sourceHash(catalog, config.human, fullKey(key))
	}

	const file = writeNamespace(run, locale, namespace)

	writeLock(run.lockFile, lock)
	process.stdout.write(`${relative(process.cwd(), file)}: ${result.translated.size} translated\n`)

	return problems
}
