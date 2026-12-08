import { GLOSSARY, META_DIR, STYLE } from "../constants"
import { joinPath } from "../path/join-path"
import { metaSchema } from "../schemas"
import type { Catalog, Config, Files } from "../types"
import { readJsonTree } from "./read-json-tree"
import { readLocale } from "./read-locale"

export function readCatalog(config: Config, files: Files): Catalog {
	return {
		messages: new Map(config.locales.map((locale) => [locale, readLocale(files, config.catalog, locale)])),
		meta: readJsonTree(files, joinPath(config.catalog, META_DIR), metaSchema, [GLOSSARY, STYLE]),
	}
}
