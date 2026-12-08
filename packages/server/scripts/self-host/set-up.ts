import { join } from "node:path"
import { configureInstance } from "./configure-instance.ts"
import { APP_SECRETS } from "./constants.ts"
import { deployWorker } from "./deploy-worker.ts"
import { ensureApp } from "./ensure-app.ts"
import { ensureSecrets } from "./ensure-secrets.ts"
import { fillConfig } from "./fill-config.ts"
import { printDone } from "./print-done.ts"
import type { Deps } from "./types.ts"
import { waitForInstall } from "./wait-for-install.ts"
import { writeConfig } from "./write-config.ts"

export async function setUp(deps: Deps): Promise<void> {
	const instance = await configureInstance(deps)
	const { app, created } = await ensureApp(deps, instance)
	const ids = { GITHUB_APP_ID: String(app.id), GITHUB_CLIENT_ID: app.clientId }
	const config = fillConfig(instance.config, { vars: ids })
	const changed = (await writeConfig(join(deps.dir, instance.files.config), config)) || instance.changed

	if (changed) deps.print(`Wrote ${instance.files.config}.`)

	await waitForInstall(deps, app, config.vars.REPO)

	const deployed = await deployWorker(deps, instance.files.config, changed ? undefined : instance.have)
	const have = created ? deployed.filter((name) => !APP_SECRETS.includes(name)) : deployed

	await ensureSecrets(deps, instance, app, have)
	printDone(deps, config.vars.ORIGIN)
}
