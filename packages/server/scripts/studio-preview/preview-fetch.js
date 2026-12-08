const commit = "c0ffee5d1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d"
const url = `https://github.com/${document.body.dataset.repo}/commit/${commit}`

const translated = Object.fromEntries(
	sampleCatalog.locales
		.filter((locale) => !sampleCatalog.human.includes(locale))
		.map((locale) => [locale, 1]),
)

const problem = ([namespace, ...name]) => ({
	file: `i18n/en/${namespace}.json`,
	key: name.join("."),
	issue: "trailing whitespace differs from zh-Hant",
})

const answers = [
	() => [200, { commit, url, translated }],
	(key) => [422, { problems: [problem(key.split("."))] }],
	() => [409, { error: "conflict" }],
	() => [501, { error: "Writes are not built yet." }],
]

let turn = 0

if (new URLSearchParams(location.search).get("as") === "reader") document.body.dataset.access = "read"

window.fetch = async (path, init) => {
	if (path === "/api/entries") return Response.json(sampleCatalog)
	if (path === "/api/logout") return new Response(null, { status: 204 })

	await new Promise((resolve) => setTimeout(resolve, 700))

	const [status, body] = answers[turn++ % answers.length](Object.keys(JSON.parse(init.body).messages)[0])

	return Response.json(body, { status })
}
