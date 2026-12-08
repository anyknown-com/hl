import { UNSPACED_LANGUAGES } from "../constants"

const spaced = (locale: string) => !UNSPACED_LANGUAGES.includes(new Intl.Locale(locale).language)

const hasText = (message: string | undefined): message is string =>
	message !== undefined && message.trim() !== ""

export function edgeSpaceProblem(
	message: string,
	locale: string,
	versions: Record<string, string | undefined>,
): string | undefined {
	const reference = Object.keys(versions).find(spaced)
	const original = reference === undefined ? undefined : versions[reference]

	if (!spaced(locale) || !hasText(original) || !hasText(message)) return undefined

	if (/^\s/.test(message) !== /^\s/.test(original)) return `leading whitespace differs from ${reference}`

	if (/\s$/.test(message) !== /\s$/.test(original) && !/['’]$/.test(message))
		return `trailing whitespace differs from ${reference}`

	return undefined
}
