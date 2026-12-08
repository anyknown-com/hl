import { SIMPLIFIED_CHINESE, TRADITIONAL_CHINESE } from "./constants"

export function negotiate(
	candidates: readonly (string | undefined)[],
	supported: readonly string[],
	fallback: string,
): string {
	const find = (tag: string) => supported.find((locale) => locale.toLowerCase() === tag.toLowerCase())

	for (const tag of candidates) {
		if (tag === undefined) continue

		const language = tag.split("-")[0].toLowerCase()
		const script = TRADITIONAL_CHINESE.test(tag) ? "zh-Hant" : SIMPLIFIED_CHINESE.test(tag) ? "zh-Hans" : tag

		const hit =
			find(tag) ??
			find(script) ??
			find(language) ??
			supported.find((locale) => locale.toLowerCase().startsWith(`${language}-`))

		if (hit) return hit
	}

	return fallback
}
