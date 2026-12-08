import { join } from "node:path"
import { GLOSSARY, META_DIR } from "../constants"
import { metaSchema } from "../schemas"
import type { Catalog, Config } from "../types"
import { readJsonTree } from "./read-json-tree"
import { readLocale } from "./read-locale"

export function readCatalog(config: Config): Catalog {
	return {
		messages: new Map(config.locales.map((locale) => [locale, readLocale(config.catalog, locale)])),
		meta: readJsonTree(join(config.catalog, META_DIR), metaSchema, GLOSSARY),
	}
}
