import type { HistoryPage } from "./types"

const sha = (digit: string) => digit.repeat(40)

export const testHistory: HistoryPage = {
	cursor: null,
	scanned: 2,
	remaining: 0,
	entries: [
		{
			sha: sha("a"),
			url: `https://github.com/acme/app/commit/${sha("a")}`,
			date: "2026-12-08T10:00:00Z",
			message: "hl: set home.title\n\nShorter.",
			author: { name: "Ana", login: "ana" },
			published: { version: 3, exact: true },
			changes: [
				{
					key: "home.title",
					messages: {
						fr: { kind: "changed", before: "Bienvenue chez vous", after: "Bienvenue {" },
						en: { kind: "changed", before: "Welcome home", after: "Welcome" },
						"zh-Hant": { kind: "changed", before: "歡迎回來", after: "歡迎" },
					},
				},
			],
		},
		{
			sha: sha("b"),
			url: `https://github.com/acme/app/commit/${sha("b")}`,
			date: "2026-12-07T10:00:00Z",
			message: "Add the greeting",
			author: { name: "Bo", login: "bo" },
			published: { version: 3, exact: false },
			changes: [
				{
					key: "home.greeting",
					description: { kind: "added", after: "Greets the user." },
					messages: { en: { kind: "added", after: "Hello, {name}." } },
				},
				{ key: "home.old", messages: { en: { kind: "removed", before: "Old" } } },
			],
		},
	],
}
