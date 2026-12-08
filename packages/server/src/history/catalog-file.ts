import { META_DIR, META_FILES } from "./constants"
import type { CatalogFile } from "./types"

export function catalogFile(path: string): CatalogFile | undefined {
	const slash = path.indexOf("/")
	const [dir, file] = [path.slice(0, slash), path.slice(slash + 1)]

	if (slash <= 0 || !file.endsWith(".json") || file === ".json") return undefined
	if (dir === META_DIR && META_FILES.has(file)) return undefined

	const namespace = file.slice(0, -".json".length)

	return dir === META_DIR ? { namespace } : { namespace, locale: dir }
}
