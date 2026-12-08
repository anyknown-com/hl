import { join } from "node:path"
import { askAnswers } from "./ask-answers.ts"
import { askOrigin } from "./ask-origin.ts"
import { askTranslate } from "./ask-translate.ts"
import { ANTHROPIC_SECRET } from "./constants.ts"
import { fillConfig } from "./fill-config.ts"
import { loadBase } from "./load-base.ts"
import { ownerKind } from "./owner-kind.ts"
import { pickAccount } from "./pick-account.ts"
import type { Deps, Instance } from "./types.ts"
import { whoami } from "./whoami.ts"
import { workerSecrets } from "./worker-secrets.ts"
import { workersDevOrigin } from "./workers-dev-origin.ts"
import { writeConfig } from "./write-config.ts"

export async function configureInstance(deps: Deps): Promise<Instance> {
	const { name, files, base, fresh } = await loadBase(deps)
	const accountId = await pickAccount(deps, base.account_id, await whoami(deps))
	const { vars, kind } = await askAnswers(deps, base, fresh, (owner) => ownerKind(deps, owner))
	const workersDev = () => workersDevOrigin(deps, name, accountId)
	const { origin, domain } = await askOrigin(deps, base.vars.ORIGIN, workersDev)
	const have = fresh ? undefined : await workerSecrets(deps, files.config)
	const translate = have?.includes(ANTHROPIC_SECRET) ? false : await askTranslate(deps)
	const config = fillConfig(base, { vars: { ...vars, ORIGIN: origin }, accountId, domain })
	const changed = await writeConfig(join(deps.dir, files.config), config)

	return { name, files, config, changed, kind, have, translate }
}
