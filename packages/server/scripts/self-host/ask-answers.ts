import { askLogins } from "./ask-logins.ts"
import { askValid } from "./ask-valid.ts"
import { QUESTIONS } from "./constants.ts"
import { isPlaceholder } from "./is-placeholder.ts"
import type { Asking, OwnerKind, Vars, WranglerConfig } from "./types.ts"

type KindOf<Kind> = (owner: string) => Promise<Kind>

export async function askAnswers<Kind extends OwnerKind | undefined>(
	deps: Asking,
	base: WranglerConfig,
	fresh: boolean,
	kindOf: KindOf<Kind>,
) {
	const vars: Partial<Vars> = {}

	for (const { name, text, pattern } of QUESTIONS) {
		const current = base.vars[name]

		if (!fresh && !isPlaceholder(current)) continue

		// oxlint-disable-next-line no-await-in-loop
		vars[name] = await askValid(deps, text, isPlaceholder(current) ? "" : current, pattern)
	}

	const [owner] = (vars.REPO ?? base.vars.REPO).split("/")
	const kind = await kindOf(owner)

	if (fresh) vars.ALLOWED_LOGINS = await askLogins(deps, owner, kind)

	return { vars, owner, kind }
}
