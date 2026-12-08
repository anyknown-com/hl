import { checkCatalog } from "../check/check-catalog"
import { jsonFile } from "../project/json-file"
import { readCatalog } from "../project/read-catalog"
import { LOCK_FILE } from "../translate/constants"
import { lockSchema } from "../translate/schemas"
import { sourceHashes } from "../translate/source-hashes"
import type { ProjectInput } from "../types"
import { entryStatus } from "./entry-status"
import { problemsByKey } from "./problems-by-key"
import type { CatalogStatus, StatusRun } from "./types"

export async function catalogStatus({ config, files }: ProjectInput): Promise<CatalogStatus> {
	const catalog = readCatalog(config, files)
	const problems = checkCatalog(config, catalog)
	const keys = new Set([...catalog.messages.values()].flatMap((messages) => [...messages.keys()]))

	const run: StatusRun = {
		config,
		catalog,
		lock: jsonFile(files, LOCK_FILE, lockSchema) ?? {},
		hashes: await sourceHashes({ config, catalog }),
		problems: problemsByKey(config, problems),
	}

	return { entries: [...keys].toSorted().map((key) => entryStatus(run, key)), problems }
}
