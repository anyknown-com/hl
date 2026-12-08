import type { Config } from "../types"

export function targetLocales(config: Config, only: string[]): string[] {
	const targets = config.locales.filter((locale) => !config.human.includes(locale))
	const other = only.find((locale) => !targets.includes(locale))

	if (other !== undefined) throw new Error(`--locale ${other}: not in locales, or in human`)

	return only.length === 0 ? targets : targets.filter((locale) => only.includes(locale))
}
