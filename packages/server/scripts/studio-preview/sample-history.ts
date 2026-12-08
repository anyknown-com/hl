const sha = (seed: string) => seed.repeat(40).slice(0, 40)

const commit = (seed: string) => ({
	sha: sha(seed),
	url: `https://github.com/anyknown-com/loop/commit/${sha(seed)}`,
})

const ana = { name: "Ana Lima", login: "ana" }

const senlima = { name: "Senlima Sun", login: "senlima" }

export const sampleHistory = [
	{
		...commit("e65cbc2"),
		date: "2026-12-09T08:42:00Z",
		message: "hl: set chat.composer.placeholder",
		author: ana,
		published: null,
		changes: [
			{
				key: "chat.composer.placeholder",
				messages: {
					en: { kind: "changed", before: "Write to {name}", after: "Message {name}" },
					"zh-Hant": { kind: "changed", before: "寫給 {name}", after: "傳訊息給 {name}" },
					ja: { kind: "changed", before: "{name} へ書く", after: "{name} にメッセージ" },
					fr: { kind: "changed", before: "Écrire à {name}", after: "Message à {name}" },
					de: { kind: "changed", before: "An {name} schreiben", after: "Nachricht an {name}" },
				},
			},
		],
	},
	{
		...commit("bc7af45"),
		date: "2026-12-08T16:05:00Z",
		message: "hl: set common.retry",
		author: ana,
		published: { version: 14, exact: true },
		changes: [
			{
				key: "common.retry",
				description: {
					kind: "changed",
					before: "Button after a failed request.",
					after: "Button shown after a request fails.",
				},
				messages: {
					en: { kind: "changed", before: "Retry the request", after: "Try again" },
					"zh-Hant": { kind: "changed", before: "重新嘗試請求", after: "再試一次" },
				},
			},
		],
	},
	{
		...commit("f8066ac"),
		date: "2026-12-07T11:20:00Z",
		message: "Settings: the storage meter shows the plan limit",
		author: senlima,
		published: { version: 14, exact: false },
		changes: [
			{
				key: "settings.storage.upgrade",
				description: { kind: "added", after: "Link to the plans page." },
				messages: { en: { kind: "changed", before: "Upgrade", after: "Get more storage" } },
			},
			{
				key: "settings.storage.used",
				messages: {
					en: { kind: "added", after: "{used} of {total} used" },
					"zh-Hant": { kind: "added", after: "已使用 {used}，共 {total}" },
				},
			},
		],
	},
	{
		...commit("48d4e90"),
		date: "2026-12-06T09:02:00Z",
		message: "hl: remove files.legacy.import",
		author: ana,
		published: { version: 13, exact: true },
		changes: [
			{
				key: "files.legacy.import",
				messages: {
					en: { kind: "removed", before: "Import from the old app" },
					"zh-Hant": { kind: "removed", before: "從舊版匯入" },
				},
			},
		],
	},
	{
		...commit("78c2a72"),
		date: "2026-12-05T14:48:00Z",
		message: "hl: set files.upload",
		author: senlima,
		published: { version: 12, exact: true },
		changes: [
			{
				key: "files.upload",
				messages: {
					en: { kind: "changed", before: "Upload a file", after: "Upload files" },
					"zh-Hant": { kind: "changed", before: "上傳一個檔案", after: "上傳檔案" },
					ja: { kind: "changed", before: "ファイルを送る", after: "ファイルをアップロード" },
				},
			},
		],
	},
]
