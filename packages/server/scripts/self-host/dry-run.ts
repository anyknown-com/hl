import { appManifest } from "./app-manifest.ts"
import { askAnswers } from "./ask-answers.ts"
import { askOrigin } from "./ask-origin.ts"
import { askTranslate } from "./ask-translate.ts"
import { configText } from "./config-text.ts"
import { fillConfig } from "./fill-config.ts"
import { loadBase } from "./load-base.ts"
import { planLines } from "./plan-lines.ts"
import type { Asking, Deps } from "./types.ts"

export async function dryRun(deps: Asking & Pick<Deps, "dir">): Promise<void> {
	deps.print("Dry run: no network calls, and no file is written.")

	const { name, files, base, fresh } = await loadBase(deps)
	const { vars, owner } = await askAnswers(deps, base, fresh, async () => undefined)
	const workersDev = async () => `https://${name}.<subdomain>.workers.dev`
	const { origin, domain } = await askOrigin(deps, base.vars.ORIGIN, workersDev)
	const translate = await askTranslate(deps)
	const accountId = base.account_id ?? "<account id>"
	const config = fillConfig(base, { vars: { ...vars, ORIGIN: origin }, accountId, domain })
	const redirectUrl = "http://127.0.0.1:<port>/callback"
	const manifest = appManifest({ worker: name, owner, origin, redirectUrl })

	planLines({ files, repo: config.vars.REPO, owner, origin, translate }).forEach((line) => deps.print(line))
	deps.print("\nThe manifest:")
	deps.print(JSON.stringify(manifest, null, "\t"))
	deps.print(`\n${files.config}:`)
	deps.print(configText(config))
}
