const at = (minutes: number) => Date.UTC(2026, 11, 9, 4, 0) + minutes * 60_000

const counts = (processing: number, succeeded: number, errored = 0) => ({
	processing,
	succeeded,
	errored,
	canceled: 0,
	expired: 0,
})

const usage = (input: number, output: number) => ({
	input,
	cacheWrite: input === 0 ? 0 : 2400,
	cacheRead: input === 0 ? 0 : 52_800,
	output,
})

const commit = "9f3e2a1c7b6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f"

const url = `https://github.com/anyknown-com/loop/commit/${commit}`

const running = {
	id: "0mxf5ji7i-09962f4c",
	kind: "batch",
	origin: "bulk",
	by: "senlima-sun",
	createdAt: at(28),
	updatedAt: at(31),
	status: "running",
	locales: ["ja", "fr", "de", "es"],
	namespaces: [],
	messages: 312,
	translated: 0,
	rejected: 0,
	requests: 24,
	counts: counts(15, 8, 1),
	batchId: "msgbatch_01QSwDab7a3nSjTVUCj3fcMQ",
	usage: usage(0, 0),
	cost: 0,
	estimate: 0.1842,
}

const done = {
	...running,
	id: "0mxezq81k-5c2e9a10",
	createdAt: at(-1440),
	updatedAt: at(-1380),
	endedAt: at(-1381),
	status: "done",
	locales: ["ja", "de"],
	namespaces: ["pass"],
	messages: 41,
	translated: 40,
	rejected: 1,
	requests: 4,
	counts: counts(0, 4),
	batchId: "msgbatch_01Hc8Vb2RzqP4wDkLmN7xT5e",
	usage: usage(18_420, 6_310),
	cost: 0.0456,
	estimate: 0.0611,
	commit,
	url,
}

const save = (id: string, minutes: number, cost: number) => ({
	...running,
	id,
	kind: "direct",
	origin: "save",
	createdAt: at(minutes),
	updatedAt: at(minutes),
	endedAt: at(minutes) + 9400,
	status: "done",
	locales: ["ja", "fr", "de", "es"],
	messages: 4,
	translated: 4,
	requests: 4,
	counts: counts(0, 4),
	batchId: undefined,
	usage: usage(3_960, 410),
	cost,
	estimate: undefined,
	commit,
	url,
})

const failed = {
	...save("0mxf2b9x3-77aa01de", -45, 0.0021),
	status: "failed",
	translated: 0,
	rejected: 1,
	commit: undefined,
	url: undefined,
}

export const sampleJobs = [running, save("0mxf4k2p8-1f0e6b3a", 12, 0.0118), failed, done]

const events = {
	[running.id]: [
		{ at: at(28), type: "started", messages: 312, requests: 24, locales: running.locales },
		{ at: at(28), type: "submitted", batchId: running.batchId, requests: 24 },
		{ at: at(28.5), type: "status", status: "in_progress", counts: counts(24, 0) },
		{ at: at(30), type: "status", status: "in_progress", counts: counts(19, 5) },
		{ at: at(31), type: "status", status: "in_progress", counts: counts(15, 8, 1) },
	],
	[done.id]: [
		{ at: at(-1440), type: "started", messages: 41, requests: 4, locales: done.locales },
		{ at: at(-1440), type: "submitted", batchId: done.batchId, requests: 4 },
		{ at: at(-1439.5), type: "status", status: "in_progress", counts: counts(4, 0) },
		{ at: at(-1392), type: "status", status: "ended", counts: counts(0, 4) },
		{
			at: at(-1392),
			type: "rejected",
			round: 1,
			locale: "de",
			key: "pass.approvals/count",
			reason: 'missing {count} in "Freigaben"',
		},
		{
			at: at(-1392),
			type: "rejected",
			round: 1,
			locale: "ja",
			key: "pass.vault/empty",
			reason: "empty",
		},
		{ at: at(-1392), type: "retry", kind: "direct", requests: 2, messages: 2 },
		{ at: at(-1391), type: "status", status: "ended", counts: counts(0, 2) },
		{
			at: at(-1391),
			type: "rejected",
			round: 2,
			locale: "de",
			key: "pass.approvals/count",
			reason: 'missing {count} in "Freigaben ausstehend"',
		},
		{ at: at(-1381), type: "committed", commit, url, translated: 40 },
	],
}

const savedEvents = (job: (typeof sampleJobs)[number]) => [
	{ at: job.createdAt, type: "started", messages: 4, locales: job.locales },
	{ at: job.createdAt + 8000, type: "status", status: "ended", counts: counts(0, 4) },
	job.status === "done"
		? { at: job.createdAt + 9400, type: "committed", commit, url, translated: 4 }
		: { at: job.createdAt + 9400, type: "error", error: "The branch moved twice while committing." },
]

export const sampleEvents = Object.fromEntries(
	sampleJobs.map((job) => [job.id, events[job.id] ?? savedEvents(job)]),
)

export const samplePreview = {
	locales: ["ja", "fr", "de", "es"],
	namespaces: [],
	messages: 312,
	requests: 24,
	kind: "batch",
	estimate: 0.1842,
	left: 3688,
}
