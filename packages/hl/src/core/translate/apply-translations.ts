import { freshResult } from "./fresh-result"
import { saveResult } from "./save-result"
import { targetLocales } from "./target-locales"
import { translateRun } from "./translate-run"
import type { Applied, ApplyInput, SavedBatch } from "./types"

export async function applyTranslations({ results, ...input }: ApplyInput): Promise<Applied> {
	const translated: Applied["translated"] = {}
	const skipped: Applied["skipped"] = []

	const onSave = ({ locale, translated: count }: SavedBatch) => {
		translated[locale] = (translated[locale] ?? 0) + count
	}

	const run = await translateRun({ ...input, onSave })
	const targets = targetLocales(run.config, [])

	for (const result of results) {
		const fresh = freshResult(run, targets, result)
		const { targetLocale: locale, namespace } = result.batch

		skipped.push(
			...[...fresh.failed].map(([key, reason]) => ({ locale, key: `${namespace}.${key}`, reason })),
		)
		saveResult(run, fresh)
	}

	return { files: run.written, translated, skipped }
}
