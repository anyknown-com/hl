import { messageProblem } from "@anyknown/hl/core"

export function sampleProblems(key: string, text: Record<string, string>) {
	const [namespace, ...name] = key.split(".")
	const reference = (locale: string) => (locale === "en" ? text[locale] : text.en)

	return Object.entries(text).flatMap(([locale, message]) => {
		const issue = messageProblem(message, reference(locale))

		return issue === undefined
			? []
			: [{ file: `i18n/${locale}/${namespace}.json`, key: name.join("."), issue }]
	})
}
