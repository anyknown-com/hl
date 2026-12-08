import type { Catalog } from "./types"

export const testCatalog: Catalog = {
	commit: "0123456789abcdef0123456789abcdef01234567",
	source: "en",
	human: ["en", "zh-Hant"],
	locales: ["en", "zh-Hant", "fr"],
	entries: [
		{
			key: "files.count",
			description: "How many files are in the folder.",
			messages: {
				en: "{count, plural, one {# file} other {# files}}",
				"zh-Hant": "{count} 個檔案",
				fr: "{count, plural, one {# fichier} other {# fichiers}}",
			},
			missing: [],
			stale: ["fr"],
			problems: [],
		},
		{
			key: "home.greeting",
			messages: { en: "Hello, {name}.", "zh-Hant": "你好，{name}。" },
			missing: ["fr"],
			stale: [],
			problems: [],
		},
		{
			key: "home.title",
			messages: { en: "Welcome", "zh-Hant": "歡迎", fr: "Bienvenue {" },
			missing: [],
			stale: [],
			problems: [
				{ file: "i18n/fr/home.json", key: "title", issue: 'syntax error: Expected "}" at position 11' },
			],
		},
	],
}
