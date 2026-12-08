import { existsSync } from "node:fs"
import { join } from "node:path"
import { askValid } from "./ask-valid.ts"
import { NAME_PATTERN, TEMPLATE } from "./constants.ts"
import { fromTemplate } from "./from-template.ts"
import { readConfig } from "./read-config.ts"
import type { Asking, Deps } from "./types.ts"

export async function loadBase(deps: Asking & Pick<Deps, "dir">) {
	const name = await askValid(deps, "Worker name", "hl", NAME_PATTERN)
	const files = { config: `deploy/${name}.jsonc`, secrets: `deploy/${name}.secrets.json` }
	const path = join(deps.dir, files.config)
	const existing = existsSync(path) ? await readConfig(path) : undefined
	const base = existing ?? fromTemplate(await readConfig(join(deps.dir, TEMPLATE)), name)

	return { name, files, base, fresh: !existing }
}
