import { GLOSSARY, META_DIR, STYLE } from "../constants"
import { joinPath } from "../path/join-path"
import { jsonFile } from "../project/json-file"
import { readCatalog } from "../project/read-catalog"
import { LOCK_FILE } from "./constants"
import { glossarySchema, lockSchema, styleSchema } from "./schemas"
import { sourceHashes } from "./source-hashes"
import type { RunInput, TranslateRun } from "./types"

export async function translateRun({ config, files, keys, onSave }: RunInput): Promise<TranslateRun> {
	const catalog = readCatalog(config, files)
	const meta = (name: string) => joinPath(config.catalog, META_DIR, `${name}.json`)

	return {
		config,
		catalog,
		lock: jsonFile(files, LOCK_FILE, lockSchema) ?? {},
		glossary: jsonFile(files, meta(GLOSSARY), glossarySchema) ?? {},
		styles: jsonFile(files, meta(STYLE), styleSchema) ?? {},
		hashes: await sourceHashes({ config, catalog }),
		keys: keys === undefined ? undefined : new Set(keys),
		written: new Map(),
		onSave,
	}
}
