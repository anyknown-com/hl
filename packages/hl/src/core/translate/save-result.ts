import { problemAt } from "../check/problem-at"
import type { Problem } from "../types"
import { lockFile } from "./lock-file"
import { namespaceFile } from "./namespace-file"
import type { BatchResult, TranslateRun } from "./types"

export function saveResult(run: TranslateRun, { batch, translated, failed }: BatchResult): Problem[] {
	const { config, catalog, lock } = run
	const { targetLocale: locale, namespace } = batch
	const fullKey = (key: string) => `${namespace}.${key}`

	const problems = [...failed].map(([key, problem]) =>
		problemAt(config.catalog, locale, fullKey(key), problem),
	)

	if (translated.size === 0) return problems

	lock[locale] ??= {}

	for (const [key, message] of translated) {
		catalog.messages.get(locale)!.set(fullKey(key), message)
		lock[locale][fullKey(key)] = run.hashes.get(fullKey(key))!
	}

	const file = namespaceFile(run, locale, namespace)
	const files = new Map([file, lockFile(lock)])

	for (const [path, text] of files) run.written.set(path, text)

	run.onSave?.({ file: file[0], locale, translated: translated.size, files })

	return problems
}
