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

const savedJob = { id: sampleJobs.jobs[1].id, cost: sampleJobs.jobs[1].cost }

const answers = [
	() => [200, { commit, url, translated, job: savedJob }],
	(key) => [422, { problems: [problem(key.split("."))] }],
	() => [409, { error: "conflict" }],
	() => [501, { error: "Writes are not built yet." }],
]

const historyPage = (search) => {
	const query = new URLSearchParams(search)
	const [key, locale, author] = ["key", "locale", "author"].map((name) => query.get(name))
	const from = Number(query.get("cursor") ?? 0)

	const entries = sampleHistory
		.filter((entry) => author === null || entry.author.login === author)
		.map((entry) => ({
			...entry,
			changes: entry.changes
				.filter((change) => key === null || change.key.startsWith(key))
				.map((change) =>
					locale === null
						? change
						: {
								key: change.key,
								messages: locale in change.messages ? { [locale]: change.messages[locale] } : {},
							},
				)
				.filter((change) => change.description !== undefined || Object.keys(change.messages).length > 0),
		}))
		.filter((entry) => entry.changes.length > 0)

	const end = Math.min((Math.floor(from / 3) + 1) * 3, entries.length)
	const to = Math.min(from + 2, end)
	const remaining = end - to
	const next = end < entries.length ? String(end) : null

	return {
		entries: entries.slice(from, to),
		cursor: remaining > 0 ? String(to) : next,
		scanned: to - from,
		remaining,
	}
}

for (const name of ["pushState", "replaceState"]) {
	const original = history[name].bind(history)

	history[name] = (state, unused, to) => {
		try {
			original(state, unused, to)
		} catch {
			original(state, unused, `${location.pathname}${new URL(to, location.href).search}`)
		}
	}
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const stepped = (status, body) => {
	const locales = Object.keys(translated).length
	const translating = { step: "translating", locales, messages: 4, job: savedJob.id }
	const steps = status === 200 ? [translating, { step: "building" }, { step: "committing" }] : []
	const lines = [{ step: "checking" }, ...steps, { step: "done", status, body }]
	const encoder = new TextEncoder()

	const stream = new ReadableStream({
		start: (controller) =>
			lines
				.reduce(
					(sent, line) =>
						sent
							.then(() => pause(1100))
							.then(() => controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`))),
					Promise.resolve(),
				)
				.then(() => controller.close()),
	})

	return new Response(stream, { headers: { "content-type": "application/x-ndjson" } })
}

const jobList = (init) =>
	init?.method === "POST"
		? Response.json({ job: sampleJobs.jobs[0] }, { status: 202 })
		: Response.json({ jobs: sampleJobs.jobs })

const jobAnswer = (path, init) => {
	const id = decodeURIComponent(path.split("/")[3] ?? "")
	const job = sampleJobs.jobs.find((item) => item.id === id)

	if (path === "/api/jobs/preview") return Response.json({ preview: sampleJobs.preview })
	if (path === "/api/jobs") return jobList(init)
	if (job === undefined) return Response.json({ error: "There is no such job." }, { status: 404 })
	if (path.endsWith("/cancel")) return Response.json({ job: { ...job, status: "canceled" } })

	return Response.json({ job, events: sampleJobs.events[id] })
}

let turn = 0

if (new URLSearchParams(location.search).get("as") === "reader") document.body.dataset.access = "read"

window.fetch = async (path, init) => {
	if (path === "/api/entries") return Response.json(sampleCatalog)
	if (path === "/api/logout") return new Response(null, { status: 204 })

	await new Promise((resolve) => setTimeout(resolve, 700))

	if (path.startsWith("/api/history")) return Response.json(historyPage(path.slice("/api/history".length)))
	if (path.startsWith("/api/jobs")) return jobAnswer(path, init)

	const [status, body] = answers[turn++ % answers.length](Object.keys(JSON.parse(init.body).messages)[0])

	return init.headers?.accept === "application/x-ndjson"
		? stepped(status, body)
		: Response.json(body, { status })
}
