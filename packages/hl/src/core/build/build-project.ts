import { checkCatalog } from "../check/check-catalog"
import { readCatalog } from "../project/read-catalog"
import { builtAtSchema } from "../schemas"
import type { BuildInput, BuildOutput } from "../types"
import { mergeOutputs } from "./merge-outputs"
import { targetOutput } from "./target-output"

export async function buildProject({ config, files, builtAt }: BuildInput): Promise<BuildOutput> {
	const catalog = readCatalog(config, files)
	const problems = checkCatalog(config, catalog)

	if (problems.length > 0) return { files: new Map(), owned: [], problems }

	const at = builtAtSchema.parse(builtAt)

	const targets = Object.values(config.targets).map((target) =>
		targetOutput({ config, catalog }, files, target, at),
	)

	return { ...mergeOutputs(await Promise.all(targets)), problems }
}
