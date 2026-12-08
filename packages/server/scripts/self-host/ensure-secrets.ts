import { randomBytes } from "node:crypto"
import { join } from "node:path"
import { ANTHROPIC_SECRET, TOKEN_KEY_BYTES } from "./constants.ts"
import { putSecrets } from "./put-secrets.ts"
import { readSecrets } from "./read-secrets.ts"
import type { App, Deps, Instance } from "./types.ts"
import { writeSecrets } from "./write-secrets.ts"

export async function ensureSecrets(deps: Deps, instance: Instance, app: App, have: string[]): Promise<void> {
	const path = join(deps.dir, instance.files.secrets)
	const secrets = await readSecrets(path)
	const tokenKey = secrets.tokenKey ?? randomBytes(TOKEN_KEY_BYTES).toString("base64")

	const values = {
		GITHUB_CLIENT_SECRET: app.clientSecret,
		GITHUB_APP_PRIVATE_KEY: app.privateKey,
		GITHUB_WEBHOOK_SECRET: app.webhookSecret,
		TOKEN_KEY: tokenKey,
	}

	const missing = Object.entries(values).filter(([name]) => !have.includes(name))

	if (!secrets.tokenKey && !have.includes("TOKEN_KEY")) await writeSecrets(path, { ...secrets, tokenKey })

	await putSecrets(deps, instance.files.config, missing)

	if (!instance.translate) return

	deps.print("wrangler asks for the Anthropic API key now. It does not show what you type.")
	await deps.wrangler(["secret", "put", ANTHROPIC_SECRET, "-c", instance.files.config], { live: true })
}
