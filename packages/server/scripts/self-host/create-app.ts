import { randomBytes } from "node:crypto"
import { appManifest } from "./app-manifest.ts"
import { STATE_BYTES } from "./constants.ts"
import { convertCode } from "./convert-code.ts"
import { manifestPage } from "./manifest-page.ts"
import { newAppUrl } from "./new-app-url.ts"
import { receiveCode } from "./receive-code.ts"
import type { App, Deps, OwnerKind } from "./types.ts"

type Target = { worker: string; owner: string; kind: OwnerKind; origin: string }

export async function createApp(
	deps: Pick<Deps, "print" | "open" | "fetch">,
	target: Target,
	keep: (code: string) => Promise<void>,
): Promise<App> {
	const state = randomBytes(STATE_BYTES).toString("hex")
	const action = newAppUrl(target.owner, target.kind, state)
	const page = (redirectUrl: string) => manifestPage(action, appManifest({ ...target, redirectUrl }))
	const local = await receiveCode(state, page)

	deps.print(`Opening ${local.url} in the browser. It sends you on to GitHub.`)
	deps.print("On GitHub, check the name of the App, then click Create GitHub App.")
	deps.open(local.url)

	const code = await local.code

	await keep(code)

	return convertCode(deps, code)
}
