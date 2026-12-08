import { fileEdits } from "./file-edits"
import type { FileVersions, KeyChange } from "./types"

export function keyChanges(files: FileVersions[]): KeyChange[] {
	const changes = new Map<string, KeyChange>()

	for (const { key, locale, edit } of files.flatMap(fileEdits)) {
		const change = changes.get(key) ?? { key, messages: {} }

		if (locale === undefined) change.description = edit
		else change.messages[locale] = edit

		changes.set(key, change)
	}

	return [...changes.values()].toSorted((a, b) => (a.key < b.key ? -1 : 1))
}
