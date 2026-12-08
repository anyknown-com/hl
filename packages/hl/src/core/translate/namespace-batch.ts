import { batchMessage } from "./batch-message"
import type { Batch, TranslateRun } from "./types"

export function namespaceBatch(
	run: TranslateRun,
	locale: string,
	namespace: string,
	fullKeys: string[],
): Batch {
	const terms = Object.entries(run.glossary).flatMap(([term, translations]) =>
		translations[locale] === undefined ? [] : [[term, translations[locale]] as const],
	)

	return {
		targetLocale: locale,
		targetPluralCategories: new Intl.PluralRules(locale).resolvedOptions().pluralCategories,
		sourceLocale: run.config.source,
		namespace,
		glossary: Object.fromEntries(terms),
		style: run.styles[locale],
		messages: fullKeys.map((fullKey) => batchMessage(run, fullKey)),
	}
}
