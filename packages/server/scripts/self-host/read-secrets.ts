import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { secretsFileSchema } from "./schemas.ts"
import type { SecretsFile } from "./types.ts"

export async function readSecrets(path: string): Promise<SecretsFile> {
	if (!existsSync(path)) return {}

	return secretsFileSchema.parse(JSON.parse(await readFile(path, "utf8")))
}
