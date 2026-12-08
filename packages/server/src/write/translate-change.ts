import { translateProject } from "@anyknown/hl/core"
import type { Config, Files, ModelClient, Problem, SavedBatch } from "@anyknown/hl/core"
import type { Translated } from "./types"
import { untranslatedChange } from "./untranslated-change"

export async function translateChange(
	config: Config,
	files: Files,
	keys: string[],
	ask: ModelClient | undefined,
): Promise<{ files: Map<string, string>; problems: Problem[]; translated: Translated }> {
	if (ask === undefined) return untranslatedChange(config, files, keys)

	const translated: Translated = {}

	const onSave = ({ locale, translated: count }: SavedBatch) => {
		translated[locale] = (translated[locale] ?? 0) + count
	}

	const output = await translateProject({ config, files, ask, keys, onSave })

	return { files: output.files, problems: output.problems, translated }
}
