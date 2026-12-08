import { join, relative } from "node:path"
import { DEFAULT_MODEL } from "../../core/translate/constants"
import { translateProject } from "../../core/translate/translate-project"
import type { SavedBatch } from "../../core/translate/types"
import { loadConfig } from "../project/load-config"
import { readProject } from "../project/read-project"
import { reportProblems } from "../project/report-problems"
import { writeFiles } from "../project/write-files"
import { claudeClient } from "../translate/claude-client"
import type { CliOptions } from "../types"

export async function translate(
	options: CliOptions,
	ask = claudeClient(options.model ?? DEFAULT_MODEL),
): Promise<void> {
	const { root, config } = loadConfig(options.config)
	const files = readProject(root, config)

	const onSave = (saved: SavedBatch) => {
		writeFiles(root, saved.files)
		process.stdout.write(
			`${relative(process.cwd(), join(root, saved.file))}: ${saved.translated} translated\n`,
		)
	}

	const { problems } = await translateProject({ config, files, ask, locales: options.locales, onSave })

	reportProblems(root, problems)
}
