export const config = {
	project: "app",
	source: "en",
	locales: ["en", "de"],
	human: ["en"],
	catalog: "i18n",
	targets: { web: { include: ["app"], out: "dist", ts: "src/messages.gen.ts" } },
}

export const en = { greet: "Hello {name}", title: "Inbox", "zone/a": "A", "zone/b": "B" }

export const writeFiles = {
	"hl.config.json": JSON.stringify(config),
	"i18n/en/app.json": JSON.stringify(en),
	"i18n/de/app.json": JSON.stringify({
		greet: "Hallo {name}",
		title: "Posteingang",
		"zone/a": "A",
		"zone/b": "B",
	}),
	"i18n/_meta/app.json": JSON.stringify({ maps: ["zone"], descriptions: { "zone/a": "Zone A" } }),
	"hl.lock.json": JSON.stringify({
		de: { "app.greet": "0000000000000000", "app.zone/a": "0000000000000000" },
	}),
	"dist/v/0000000000000000/en.json": "{}",
	"README.md": "sandbox",
}
