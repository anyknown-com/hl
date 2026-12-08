import { jsonFile } from "../project/json-file"
import { readCatalog } from "../project/read-catalog"
import { splitKey } from "../project/split-key"
import { LOCK_FILE } from "../translate/constants"
import { lockFile } from "../translate/lock-file"
import { namespaceFile } from "../translate/namespace-file"
import { lockSchema } from "../translate/schemas"
import type { EditOutput, ProjectInput } from "../types"
import { descriptionFiles } from "./description-files"
import { removalProblem } from "./removal-problem"

export function removeMessages({ config, files }: ProjectInput, fullKeys: string[]): EditOutput {
	const catalog = readCatalog(config, files)
	const lock = jsonFile(files, LOCK_FILE, lockSchema)
	const problems = fullKeys.flatMap((fullKey) => removalProblem(config, catalog, fullKey) ?? [])

	if (problems.length > 0) return { files: new Map(), problems }

	for (const fullKey of fullKeys) {
		for (const messages of catalog.messages.values()) messages.delete(fullKey)
		for (const hashes of Object.values(lock ?? {})) delete hashes[fullKey]
	}

	const namespaces = [...new Set(fullKeys.map((fullKey) => splitKey(fullKey)[0]))]

	const messageFiles = config.locales
		.flatMap((locale) => namespaces.map((namespace) => namespaceFile({ config, catalog }, locale, namespace)))
		.filter(([path]) => files.has(path))

	return {
		files: new Map([
			...messageFiles,
			...descriptionFiles(config, catalog, fullKeys),
			...(lock === undefined ? [] : [lockFile(lock)]),
		]),
		problems,
	}
}
