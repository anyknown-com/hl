import { readCatalog } from "../project/read-catalog"
import type { Problem, ProjectInput } from "../types"
import { checkCatalog } from "./check-catalog"

export function checkProject({ config, files }: ProjectInput): Problem[] {
	return checkCatalog(config, readCatalog(config, files))
}
