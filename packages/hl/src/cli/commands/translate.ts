import { claudeClient } from "../translate/claude-client"
import { DEFAULT_MODEL } from "../translate/constants"
import { translateProject } from "../translate/translate-project"
import type { CliOptions } from "../types"

export function translate(options: CliOptions): Promise<void> {
	return translateProject(options.config, options.locales ?? [], claudeClient(options.model ?? DEFAULT_MODEL))
}
