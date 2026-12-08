import { afterEach, describe, expect, it, vi } from "vitest"
import { LAST_LOCALES_KEY } from "../constants"
import { mountStudio, settle } from "../mount-studio"
import { testHistory } from "./test-history"

const texts = (root: HTMLElement, selector: string) =>
	[...root.querySelectorAll(selector)].map((element) => element.textContent)

const historyFetch = () => {
	const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(testHistory))

	vi.stubGlobal("fetch", fetch)

	return fetch
}

const urls = (fetch: ReturnType<typeof historyFetch>) => fetch.mock.calls.map(([url]) => String(url))

const mountHistory = async (access?: "read" | "write") => {
	history.replaceState(null, "", "/studio/history")

	const root = await mountStudio(access)

	await settle()

	return root
}

afterEach(() => {
	localStorage.clear()
	history.replaceState(null, "", "/studio")
	vi.unstubAllGlobals()
})

describe("history", () => {
	it("lists changes newest first with word and character diffs, and filters in the URL", async () => {
		const fetch = historyFetch()
		const root = await mountHistory()

		expect(urls(fetch)).toEqual(["/api/history"])
		expect(texts(root, ".change-message")).toEqual(["hl: set home.title", "Add the greeting"])
		expect(texts(root, ".edit-line.before del")).toEqual([" home", "回來", "chez vous"])
		expect(texts(root, ".edit-line.after ins")).toEqual(["{"])
		expect(texts(root, ".added .argument")).toEqual(["{name}"])
		expect(texts(root, ".published")).toEqual(["Published as v3", "Published after this, in v3"])

		const key = root.querySelector<HTMLInputElement>(".history-filters input")!

		key.value = "home.greeting"
		key.form!.dispatchEvent(new CustomEvent("submit", { bubbles: true, cancelable: true, detail: {} }))
		await settle()
		root.querySelectorAll<HTMLButtonElement>("button.author")[1].click()
		await settle()

		expect(urls(fetch).slice(1)).toEqual([
			"/api/history?key=home.greeting",
			"/api/history?key=home.greeting&author=bo",
		])
		expect(location.pathname + location.search).toBe("/studio/history?key=home.greeting&author=bo")
	})

	it("puts an old message into the editor with Use this text, and saves nothing", async () => {
		const fetch = historyFetch()
		const root = await mountHistory()
		const uses = root.querySelectorAll<HTMLButtonElement>("button.use")

		expect([...uses].map((button) => button.textContent)).toEqual([
			"Use this text for home.title in English",
			"Use this text for home.title in Traditional Chinese",
		])

		uses[0].click()
		await settle()

		expect(root.querySelector("#panel-key")?.textContent).toBe("home.title")
		expect(root.querySelector<HTMLTextAreaElement>("#message-en")?.value).toBe("Welcome home")
		expect(document.activeElement?.id).toBe("message-en")
		expect(urls(fetch).filter((url) => url !== "/api/history")).toEqual([])
		expect(root.querySelector(".save-bar .primary")?.textContent).toContain("Save")
	})

	it("shows the history of one key in its panel, across locales", async () => {
		const fetch = historyFetch()

		const root = await mountStudio()

		;[...root.querySelectorAll<HTMLButtonElement>("tbody .key")]
			.find((key) => key.textContent === "home.title")!
			.click()
		await settle()

		const toggle = root.querySelector<HTMLButtonElement>(".key-history .disclosure")!

		expect(toggle.getAttribute("aria-expanded")).toBe("false")
		expect(fetch).not.toHaveBeenCalled()

		toggle.click()
		await settle()
		await settle()

		expect(urls(fetch)).toEqual(["/api/history?key=home.title"])
		expect(toggle.getAttribute("aria-expanded")).toBe("true")
		expect(texts(root, ".key-history .change-message")).toEqual(["hl: set home.title"])
		expect(texts(root, ".key-history .edit-label")).toEqual([
			"English en",
			"Traditional Chinese zh-Hant",
			"French fr",
		])
		expect(root.querySelector(".key-history .change-key")).toBeNull()
	})

	it("shows only the languages chosen in the picker", async () => {
		historyFetch()
		localStorage.setItem(LAST_LOCALES_KEY, JSON.stringify(["en"]))

		const root = await mountHistory()

		expect(texts(root, ".edit-label")).toEqual(["English en", "Description", "English en", "English en"])
		expect(texts(root, ".history-filters option")).toEqual(["All languages", "English (en)"])
	})

	it("keeps reading a page the server answers in parts, and shows how far it got", async () => {
		const [newest, older] = testHistory.entries

		const parts = [
			{ entries: [newest], cursor: "part-2", scanned: 1, remaining: 1 },
			{ entries: [older], cursor: null, scanned: 1, remaining: 0 },
		]

		const gate = Promise.withResolvers<void>()

		const fetch = vi.fn<typeof globalThis.fetch>(async () => {
			if (parts.length === 1) await gate.promise

			return Response.json(parts.shift())
		})

		vi.stubGlobal("fetch", fetch)
		history.replaceState(null, "", "/studio/history")

		const root = await mountStudio()

		await settle()

		expect(root.querySelector(".history-status")?.textContent).toBe("Reading the history: 1 of 2 commits…")
		expect(root.querySelector(".history-foot button")?.textContent).toBe("Stop")

		gate.resolve()
		await settle()
		await settle()

		expect(urls(fetch)).toEqual(["/api/history", "/api/history?cursor=part-2"])
		expect(texts(root, ".change-message")).toEqual(["hl: set home.title", "Add the greeting"])
		expect(root.querySelector(".history-status")?.textContent).toBe("All 2 changes.")
	})

	it("offers a reader no Use this text", async () => {
		historyFetch()

		const root = await mountHistory("read")

		expect(root.querySelectorAll(".change")).toHaveLength(2)
		expect(root.querySelectorAll("button.use")).toHaveLength(0)
	})
})
