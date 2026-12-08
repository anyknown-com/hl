import { readFile } from "node:fs/promises"
import ts from "typescript"
import { configSchema } from "./schemas.ts"
import type { WranglerConfig } from "./types.ts"

export async function readConfig(path: string): Promise<WranglerConfig> {
	const { config, error } = ts.parseConfigFileTextToJson(path, await readFile(path, "utf8"))

	if (error) throw new Error(`${path} is not valid JSONC.`)

	configSchema.parse(config)

	return config
}
