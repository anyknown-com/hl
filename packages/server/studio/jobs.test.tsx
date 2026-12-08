import { afterEach, describe, expect, it, vi } from "vitest"
import { mountStudio, settle } from "./mount-studio"

type Route = (init?: RequestInit) => Response | Promise<Response>

const counts = (processing: number, succeeded: number) => ({
	processing,
	succeeded,
	errored: 0,
	canceled: 0,
	expired: 0,
})

const usage = { input: 1000, cacheWrite: 0, cacheRead: 0, output: 100 }

const job = {
	kind: "batch",
	origin: "bulk",
	by: "ana",
	createdAt: Date.UTC(2026, 11, 9, 4, 28),
	updatedAt: Date.UTC(2026, 11, 9, 4, 29),
	locales: ["fr"],
	namespaces: [],
	messages: 22,
	translated: 0,
	rejected: 0,
	requests: 22,
	usage,
	cost: 0,
	estimate: 0.0347,
}

const batch = { ...job, id: "b1", status: "running", counts: counts(17, 5), batchId: "msgbatch_01" }

const save = {
	...job,
	id: "s1",
	kind: "direct",
	origin: "save",
	status: "done",
	messages: 1,
	translated: 1,
	requests: 1,
	counts: counts(0, 1),
	cost: 0.003,
	commit: "fedcba9876543210",
	url: "https://github.com/acme/app/commit/fedcba98",
}

const routes = (table: Record<string, Route>) => {
	const fetch = vi.fn<typeof globalThis.fetch>(async (input, init) => {
		const route = table[`${init?.method ?? "GET"} ${String(input)}`]

		return route === undefined ? new Response(null, { status: 404 }) : route(init)
	})

	vi.stubGlobal("fetch", fetch)

	return fetch
}

const field = <T extends HTMLElement>(root: HTMLElement, selector: string) => root.querySelector<T>(selector)!

const texts = (root: HTMLElement, selector: string) =>
	[...root.querySelectorAll(selector)].map((element) => element.textContent?.trim())

const button = (root: HTMLElement, label: string) =>
	[...root.querySelectorAll<HTMLButtonElement>("button")].find((item) => item.textContent?.trim() === label)!

const tick = async (ms: number) => {
	vi.advanceTimersByTime(ms)
	await settle()
	await settle()
}

afterEach(() => {
	vi.useRealTimers()
	vi.unstubAllGlobals()
	history.replaceState(null, "", "/studio")
	localStorage.clear()
})

describe("studio jobs", () => {
	it("shows the steps of a save with its elapsed time, then the commit, the cost and the job", async () => {
		vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] })

		const stream = new TransformStream<string, string>()
		const writer = stream.writable.getWriter()

		const line = async (value: object) => {
			await writer.write(`${JSON.stringify(value)}\n`)
			await settle()
			await settle()
		}

		const fetch = routes({
			"POST /api/set": () =>
				new Response(stream.readable.pipeThrough(new TextEncoderStream()), {
					headers: { "content-type": "application/x-ndjson; charset=utf-8" },
				}),
		})

		const root = await mountStudio()
		const steps = () => texts(root, ".save-steps li")

		const current = () => field(root, ".save-steps [aria-current=step]").textContent

		;[...root.querySelectorAll<HTMLButtonElement>("tbody .key")]
			.find((key) => key.textContent === "home.title")!
			.click()
		await settle()

		const editor = field<HTMLTextAreaElement>(root, "#message-en")

		editor.value = "Welcome back"
		editor.dispatchEvent(new Event("input", { bubbles: true }))
		await settle()
		field<HTMLButtonElement>(root, ".save-bar .primary").click()
		await settle()

		expect(fetch.mock.calls[0][1]?.headers).toMatchObject({ accept: "application/x-ndjson" })
		expect(current()).toBe("Checking")

		await line({ step: "checking" })
		await line({ step: "translating", locales: 1, messages: 1, job: "s1" })
		await tick(3000)

		expect(steps()).toEqual(["Checking", "Translating into 1 language", "Building", "Committing"])
		expect(current()).toBe("Translating into 1 language")
		expect(field(root, ".save-steps .done").textContent).toBe("Checking")
		expect(field(root, ".elapsed").textContent).toBe("3 s")

		await line({ step: "building" })
		await line({ step: "committing" })
		expect(current()).toBe("Committing")

		await line({
			step: "done",
			status: 200,
			body: { commit: save.commit, url: save.url, translated: { fr: 1 }, job: { id: "s1", cost: 0.003 } },
		})
		await writer.close()
		await settle()
		await settle()

		expect(field(root, ".save-status").textContent).toBe(
			"Saved in commit fedcba9. Translated 1 message into 1 locale for $0.0030; reload to see them. Job details",
		)
		expect(field<HTMLAnchorElement>(root, ".save-status a[href^='/studio/jobs/']").getAttribute("href")).toBe(
			"/studio/jobs/s1",
		)
	})

	it("lists the jobs, opens a running batch with its progress, and refreshes it until it ends", async () => {
		vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] })
		history.replaceState(null, "", "/studio/jobs")

		const ended = { ...batch, status: "done", counts: counts(0, 22), translated: 22, cost: 0.033 }

		const answers = [
			{ job: batch, events: [] },
			{ job: ended, events: [] },
		]

		routes({
			"GET /api/jobs": () => Response.json({ jobs: [batch, save] }),
			"GET /api/jobs/b1": () => Response.json(answers.shift()),
		})

		const root = await mountStudio()

		await settle()
		expect(texts(root, ".jobs tbody .job-link")).toEqual(["Bulk run", "Save"])
		expect(texts(root, ".jobs tbody .status-chip")).toEqual(["Running", "Done"])
		expect(texts(root, ".jobs tbody .progress-cell .num")).toEqual(["5/22", "1/1"])
		expect(field(root, ".jobs tbody td:nth-child(5)").textContent).toBe("about $0.0347")

		field<HTMLAnchorElement>(root, ".jobs tbody .job-link").click()
		await settle()
		await settle()

		expect(location.pathname).toBe("/studio/jobs/b1")
		expect(texts(root, ".legend li")).toEqual(["5 succeeded", "17 processing"])
		expect(field(root, ".legend p").textContent).toBe("5 of 22 requests ended")
		expect(field(root, ".job-facts").textContent).toContain("msgbatch_01")
		expect(button(root, "Cancel batch")).toBeDefined()

		await tick(3000)

		expect(texts(root, ".legend li")).toEqual(["22 succeeded"])
		expect(field(root, ".job-state").textContent).toBe("Done")
		expect(button(root, "Cancel batch")).toBeUndefined()
	})

	it("previews a bulk run of what the grid shows, and starts it only when confirmed", async () => {
		const preview = {
			locales: ["fr"],
			namespaces: [],
			messages: 2,
			requests: 2,
			kind: "direct",
			estimate: 0.0042,
			left: 4000,
		}

		const started = { ...batch, id: "b2", kind: "direct" }

		const fetch = routes({
			"POST /api/jobs/preview": () => Response.json({ preview }),
			"POST /api/jobs": () => Response.json({ job: started }, { status: 202 }),
			"GET /api/jobs/b2": () => Response.json({ job: started, events: [] }),
		})

		const root = await mountStudio()

		const sent = () =>
			fetch.mock.calls
				.filter(([, init]) => init?.method === "POST")
				.map(([input, init]) => [String(input), JSON.parse(String(init?.body))])

		button(root, "Translate missing…").click()
		await settle()

		const dialog = field<HTMLDialogElement>(root, "dialog.run-dialog")

		const boxes = () =>
			[...dialog.querySelectorAll<HTMLInputElement>("input:checked")].map(({ value }) => value)

		expect(dialog.open).toBe(true)
		expect(boxes()).toEqual(["fr", "files", "home"])

		button(dialog, "Preview").click()
		await settle()
		await settle()

		expect(sent()).toEqual([["/api/jobs/preview", { locales: ["fr"], namespaces: [] }]])
		expect(field(dialog, ".preview-count").textContent).toBe("2 messages in 2 requests, about $0.0042")

		dialog.querySelector<HTMLInputElement>("input[value=home]")!.click()
		await settle()

		expect(dialog.querySelector(".preview-count")).toBeNull()
		expect(button(dialog, "Start translating")).toBeUndefined()

		dialog.querySelector<HTMLInputElement>("input[value=home]")!.click()
		await settle()
		button(dialog, "Preview").click()
		await settle()
		await settle()
		button(dialog, "Start translating").click()
		await settle()
		await settle()

		expect(sent().slice(1)).toEqual([
			["/api/jobs/preview", { locales: ["fr"], namespaces: [] }],
			["/api/jobs", { locales: ["fr"], namespaces: [] }],
		])
		expect(location.pathname).toBe("/studio/jobs/b2")
		expect(root.querySelector("dialog.run-dialog")).toBeNull()
	})
})
