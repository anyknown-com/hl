import { existsSync } from "node:fs"
import { writeFile } from "node:fs/promises"
import { isDeepStrictEqual } from "node:util"
import { configText } from "./config-text.ts"
import { readConfig } from "./read-config.ts"
import type { WranglerConfig } from "./types.ts"

export async function writeConfig(path: string, config: WranglerConfig): Promise<boolean> {
	const before = existsSync(path) ? await readConfig(path) : undefined

	if (isDeepStrictEqual(before, config)) return false

	await writeFile(path, configText(config))

	return true
}
