import { join, relative } from "node:path"
import { DEFAULT_MODEL } from "../../core/translate/constants"
import { translateProject } from "../../core/translate/translate-project"
import type { ModelClient, SavedBatch } from "../../core/translate/types"
import { loadConfig } from "../project/load-config"
import { readProject } from "../project/read-project"
import { reportProblems } from "../project/report-problems"
import { writeFiles } from "../project/write-files"
import { batchThresholdSchema } from "../schemas"
import { claudeClient } from "../translate/claude-client"
import { usageLine } from "../translate/usage-line"
import type { CliOptions } from "../types"

export async function translate(
	options: CliOptions,
	ask: ModelClient = claudeClient(
		options.model ?? DEFAULT_MODEL,
		batchThresholdSchema.parse(options.batchThreshold),
	),
): Promise<void> {
	const { root, config } = loadConfig(options.config)
	const files = readProject(root, config)

	const onSave = (saved: SavedBatch) => {
		writeFiles(root, saved.files)
		process.stdout.write(
			`${relative(process.cwd(), join(root, saved.file))}: ${saved.translated} translated\n`,
		)
	}

	const { problems, usage } = await translateProject({ config, files, ask, locales: options.locales, onSave })

	reportProblems(root, problems)

	if (Object.values(usage).some((tokens) => tokens > 0)) process.stdout.write(usageLine(usage))
}
