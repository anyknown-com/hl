import { HUMAN, LOCALES, SAMPLES } from "./sample-messages.ts"
import { sampleProblems } from "./sample-problems.ts"

export const sampleCatalog = {
	commit: "4be1c9d07f3a2e5b8c6d1f0a9e8b7c6d5e4f3a2b",
	source: "en",
	human: HUMAN,
	locales: LOCALES,
	entries: Object.entries(SAMPLES).map(([key, { description, stale = [], text }]) => ({
		key,
		description,
		messages: text,
		missing: LOCALES.filter((locale) => text[locale] === undefined),
		stale,
		problems: sampleProblems(key, text),
	})),
}
