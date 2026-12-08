import { join } from "node:path"
import { createApp } from "./create-app.ts"
import { readSecrets } from "./read-secrets.ts"
import { savedApp } from "./saved-app.ts"
import type { App, Deps, Instance } from "./types.ts"
import { writeSecrets } from "./write-secrets.ts"

export async function ensureApp(deps: Deps, instance: Instance): Promise<{ app: App; created: boolean }> {
	const path = join(deps.dir, instance.files.secrets)
	const secrets = await readSecrets(path)

	if (secrets.app) return { app: secrets.app, created: false }

	const { name, kind, config } = instance
	const [owner] = config.vars.REPO.split("/")
	const target = { worker: name, owner, kind, origin: config.vars.ORIGIN }

	const keep = (code: string) =>
		writeSecrets(path, { ...secrets, manifestCode: { code, receivedAt: Date.now() } })

	const app = (await savedApp(deps, secrets)) ?? (await createApp(deps, target, keep))

	await writeSecrets(path, { ...secrets, manifestCode: undefined, app })
	deps.print(
		`Created the GitHub App ${app.slug}. Its keys are in ${instance.files.secrets}: only you can read it.`,
	)

	return { app, created: true }
}
