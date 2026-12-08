import { chmod, writeFile } from "node:fs/promises"
import type { SecretsFile } from "./types.ts"

export async function writeSecrets(path: string, secrets: SecretsFile): Promise<void> {
	await writeFile(path, `${JSON.stringify(secrets, null, "\t")}\n`, { mode: 0o600 })
	await chmod(path, 0o600)
}
