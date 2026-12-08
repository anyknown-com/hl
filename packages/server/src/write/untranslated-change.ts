import { catalogStatus, LOCK_FILE, standInClient, translateProject } from "@anyknown/hl/core"
import type { Config, Files, Problem } from "@anyknown/hl/core"
import type { Translated } from "./types"

export async function untranslatedChange(
	config: Config,
	files: Files,
	keys: string[],
): Promise<{ files: Map<string, string>; problems: Problem[]; translated: Translated }> {
	const { entries } = await catalogStatus({ config, files })

	const unfilled = entries
		.filter(({ key, missing }) => keys.includes(key) && missing.length > 0)
		.map(({ key }) => key)

	const output = await translateProject({ config, files, ask: standInClient, keys: unfilled })

	output.files.delete(LOCK_FILE)

	return { files: output.files, problems: output.problems, translated: {} }
}
