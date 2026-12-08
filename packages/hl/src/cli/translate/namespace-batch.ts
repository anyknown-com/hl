import type { Project } from "../types"
import { batchMessage } from "./batch-message"
import type { Batch, Glossary } from "./types"

export function namespaceBatch(
	project: Project,
	glossary: Glossary,
	locale: string,
	namespace: string,
	fullKeys: string[],
): Batch {
	const terms = Object.entries(glossary).flatMap(([term, translations]) =>
		translations[locale] === undefined ? [] : [[term, translations[locale]] as const],
	)

	return {
		targetLocale: locale,
		targetPluralCategories: new Intl.PluralRules(locale).resolvedOptions().pluralCategories,
		sourceLocale: project.config.source,
		namespace,
		glossary: Object.fromEntries(terms),
		messages: fullKeys.map((fullKey) => batchMessage(project, fullKey)),
	}
}
