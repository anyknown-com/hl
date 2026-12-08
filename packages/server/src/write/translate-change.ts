import Anthropic from "@anthropic-ai/sdk"
import { askDirect } from "@anyknown/hl/claude"
import { DEFAULT_MODEL, directClient, translateProject } from "@anyknown/hl/core"
import type { Config, Files, Problem, SavedBatch } from "@anyknown/hl/core"
import type { Env } from "../types"
import type { Translated } from "./types"

export async function translateChange(
	env: Env,
	config: Config,
	files: Files,
	keys: string[],
): Promise<{ files: Map<string, string>; problems: Problem[]; translated: Translated }> {
	const translated: Translated = {}
	const ask = directClient(askDirect(new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }), DEFAULT_MODEL))

	const onSave = ({ locale, translated: count }: SavedBatch) => {
		translated[locale] = (translated[locale] ?? 0) + count
	}

	const output = await translateProject({ config, files, ask, keys, onSave })

	return { files: output.files, problems: output.problems, translated }
}
