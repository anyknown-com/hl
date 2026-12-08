import { confirmInstalled } from "./confirm-installed.ts"
import { GITHUB } from "./constants.ts"
import { isInstalled } from "./is-installed.ts"
import type { App, Deps } from "./types.ts"

export async function waitForInstall(
	deps: Pick<Deps, "ask" | "print" | "open" | "fetch">,
	app: App,
	repo: string,
) {
	if (await isInstalled(deps, app, repo)) return

	const url = `${GITHUB}/apps/${app.slug}/installations/new`

	deps.print(`Opening ${url}`)
	deps.print(`There, choose Only select repositories, pick ${repo}, then click Install.`)
	deps.open(url)
	await confirmInstalled(deps, app, repo)
}
