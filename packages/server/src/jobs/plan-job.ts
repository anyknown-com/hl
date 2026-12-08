import { planTranslation } from "@anyknown/hl/core"
import { appToken } from "../github"
import type { Env } from "../types"
import { readBase } from "../write/read-base"
import { BULK_TRANSLATION_OFF } from "../write/constants"
import { readProject } from "../write/read-project"
import { translates } from "../write/translates"
import type { JobRequest, Planned } from "./types"

export async function planJob(env: Env, { locales, namespaces }: JobRequest): Promise<Planned> {
	if (!translates(env)) return { status: "invalid", error: BULK_TRANSLATION_OFF }

	const token = await appToken(env)
	const base = await readBase(env, token)
	const { config } = base
	const targets = config.locales.filter((locale) => !config.human.includes(locale))
	const other = locales.find((locale) => !targets.includes(locale))

	if (other !== undefined)
		return {
			status: "invalid",
			error: `${other} is not a translated locale: choose from ${targets.join(", ")}.`,
		}

	const chosen = locales.length === 0 ? targets : targets.filter((locale) => locales.includes(locale))
	const { files } = await readProject(env, token, base)
	const batches = await planTranslation({ config, files, locales: chosen, namespaces })

	return { status: "planned", batches, locales: chosen, namespaces }
}
