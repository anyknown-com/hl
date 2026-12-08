import { isInstalled } from "./is-installed.ts"
import type { App, Deps } from "./types.ts"

export async function confirmInstalled(deps: Pick<Deps, "ask" | "print" | "fetch">, app: App, repo: string) {
	await deps.ask(`Press Enter when the App is installed on ${repo}`)

	if (await isInstalled(deps, app, repo)) return

	deps.print(`The App is not installed on ${repo} yet.`)

	return confirmInstalled(deps, app, repo)
}
