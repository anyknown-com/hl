export const catalogFiles = {
	"hl.config.json": JSON.stringify({
		project: "app",
		source: "en",
		locales: ["en", "de"],
		human: ["en"],
		catalog: "i18n",
		targets: { web: { include: ["app"], out: "dist" } },
	}),
	"i18n/en/app.json": JSON.stringify({ hello: "Hello", bye: "Bye" }),
	"i18n/de/app.json": JSON.stringify({ hello: "Hallo" }),
	"i18n/_meta/app.json": JSON.stringify({ descriptions: { hello: "Greets the user" } }),
	"hl.lock.json": JSON.stringify({ de: { "app.hello": "0000000000000000" } }),
}
