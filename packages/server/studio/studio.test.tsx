import { afterEach, describe, expect, it, vi } from "vitest"
import { mountStudio, settle } from "./mount-studio"

const rowKeys = (root: HTMLElement) => [...root.querySelectorAll("tbody .key")].map((key) => key.textContent)

const columns = (root: HTMLElement) =>
	[...root.querySelectorAll("thead .code")].map((code) => code.textContent)

const field = <T extends HTMLElement>(root: HTMLElement, selector: string) => root.querySelector<T>(selector)!

const enter = async (element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) => {
	element.value = value
	element.dispatchEvent(new Event("input", { bubbles: true }))
	await settle()
}

const toggle = async (root: HTMLElement, label: string) => {
	const box = [...root.querySelectorAll<HTMLLabelElement>(".flag")].find(
		(flag) => flag.textContent === label,
	)!

	box.querySelector("input")!.click()
	await settle()
}

const codes = (root: HTMLElement, selector: string) =>
	[...root.querySelectorAll(`${selector} .code`)].map((code) => code.textContent)

const flipLanguage = async (root: HTMLElement, locale: string) => {
	root.querySelector<HTMLInputElement>(`.choice input[value="${locale}"]`)!.click()
	await settle()
}

const chooseSet = async (root: HTMLElement, name: string) => {
	;[...root.querySelectorAll<HTMLButtonElement>(".set-choose")]
		.find((button) => button.querySelector(".label")!.textContent === name)!
		.click()
	await settle()
}

const saveSet = async (root: HTMLElement, name: string) => {
	field<HTMLInputElement>(root, "#set-name").value = name
	field(root, ".save-set").dispatchEvent(new CustomEvent("submit", { cancelable: true, detail: {} }))
	await settle()
}

const press = async (key: string) => {
	;(document.activeElement ?? document.body).dispatchEvent(
		new KeyboardEvent("keydown", { key, bubbles: true }),
	)
	await settle()
}

const open = async (root: HTMLElement, key: string) => {
	;[...root.querySelectorAll<HTMLButtonElement>("tbody .key")]
		.find((button) => button.textContent === key)!
		.click()
	await settle()
}

afterEach(() => {
	history.replaceState(null, "", "/studio")
	localStorage.clear()
	vi.unstubAllGlobals()
})

describe("studio", () => {
	it("searches keys and the text of every locale, and keeps the search in the URL", async () => {
		const root = await mountStudio()
		const search = field<HTMLInputElement>(root, "input[type=search]")

		expect(rowKeys(root)).toEqual(["files.count", "home.greeting", "home.title"])

		await enter(search, "greeting")
		expect(rowKeys(root)).toEqual(["home.greeting"])

		await enter(search, "BIENVENUE")
		expect(rowKeys(root)).toEqual(["home.title"])
		expect(location.search).toBe("?text=BIENVENUE")
		expect(field(root, ".count").textContent).toBe("1 of 3 keys")
	})

	it("filters by missing, stale and check errors in the shown languages, and keeps them in the URL", async () => {
		const root = await mountStudio()

		await toggle(root, "Missing")
		expect(rowKeys(root)).toEqual(["home.greeting"])

		await toggle(root, "Missing")
		await toggle(root, "Stale")
		expect(rowKeys(root)).toEqual(["files.count"])

		await toggle(root, "Stale")
		await toggle(root, "Check errors")
		expect(rowKeys(root)).toEqual(["home.title"])
		expect(location.search).toBe("?errors=true")

		await flipLanguage(root, "fr")
		expect(rowKeys(root)).toEqual([])
		expect(location.search).toBe("?locales=en,zh-Hant&errors=true")

		await toggle(root, "Check errors")
		await toggle(root, "Missing")
		expect(rowKeys(root)).toEqual([])
		expect(location.search).toBe("?locales=en,zh-Hant&missing=true")
	})

	it("reads the search, filters and languages from the URL", async () => {
		history.replaceState(null, "", "/studio?text=home&missing=true&locales=fr,en")

		const root = await mountStudio()

		expect(rowKeys(root)).toEqual(["home.greeting"])
		expect(field<HTMLInputElement>(root, "input[type=search]").value).toBe("home")
		expect(columns(root)).toEqual(["en", "fr"])
		expect(field(root, ".picker-value").textContent).toBe("en, fr")
		expect(location.search).toBe("?text=home&locales=en,fr&missing=true")
	})

	it("shows only the chosen languages in the grid, the sidebar and the panel", async () => {
		const root = await mountStudio()

		await flipLanguage(root, "en")
		expect(columns(root)).toEqual(["zh-Hant", "fr"])
		expect(codes(root, ".languages")).toEqual(["zh-Hant", "fr"])
		expect(location.search).toBe("?locales=zh-Hant,fr")

		await open(root, "home.title")
		expect(codes(root, ".panel .message-head")).toEqual(["zh-Hant", "fr"])
	})

	it("saves a set of languages, switches to it in one click and remembers the last choice", async () => {
		const root = await mountStudio()

		await flipLanguage(root, "zh-Hant")
		await saveSet(root, "French review")
		await chooseSet(root, "Written by people")
		expect(columns(root)).toEqual(["en", "zh-Hant"])

		await chooseSet(root, "French review")
		expect(columns(root)).toEqual(["en", "fr"])
		expect(field(root, ".picker-value").textContent).toBe("French review")

		history.replaceState(null, "", "/studio")

		const again = await mountStudio()

		expect(columns(again)).toEqual(["en", "fr"])
		expect(location.search).toBe("?locales=en,fr")
	})

	it("moves the selected row with the arrow keys, opens it with Enter and closes it with Escape", async () => {
		const root = await mountStudio()
		const current = () => root.querySelector(".entry.current .key")?.textContent

		await press("ArrowDown")
		await press("ArrowDown")
		expect(current()).toBe("home.greeting")

		await press("ArrowUp")
		await press("ArrowUp")
		expect(current()).toBe("files.count")
		expect(root.querySelector(".panel")).toBeNull()

		await press("Enter")
		expect(field(root, "#panel-key").textContent).toBe("files.count")

		await press("ArrowDown")
		expect(field(root, "#panel-key").textContent).toBe("home.greeting")

		await press("Escape")
		expect(root.querySelector(".panel")).toBeNull()
		expect(current()).toBe("home.greeting")
	})

	it("marks an invalid ICU message as you type and never sends it", async () => {
		const fetch = vi.fn<typeof globalThis.fetch>()

		vi.stubGlobal("fetch", fetch)

		const root = await mountStudio()

		await open(root, "home.greeting")
		await enter(field<HTMLTextAreaElement>(root, "#message-en"), "Hello, {name.")

		const source = field<HTMLTextAreaElement>(root, "#message-en")

		expect(source.getAttribute("aria-invalid")).toBe("true")
		expect(field(root, "#message-en-problem").textContent).toContain("syntax error")

		await enter(source, "Hello, {person}.")
		expect(field(root, "#message-zh-Hant-problem").textContent).toBe(
			"arguments [name] differ from the source [person]",
		)

		field<HTMLButtonElement>(root, ".save-bar .primary").click()
		await settle()

		expect(fetch).not.toHaveBeenCalled()
		expect(field(root, ".save-status").textContent).toBe("Fix the marked messages before saving.")
		expect(document.activeElement?.id).toBe("message-zh-Hant")
	})

	it("saves a valid edit and links the commit", async () => {
		const answer = {
			commit: "fedcba9876543210",
			url: "https://github.com/acme/app/commit/fedcba98",
			translated: { fr: 1 },
		}

		const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(answer))

		vi.stubGlobal("fetch", fetch)

		const root = await mountStudio()

		await open(root, "home.title")
		await enter(field<HTMLTextAreaElement>(root, "#message-en"), "Welcome back")
		field<HTMLButtonElement>(root, ".save-bar .primary").click()
		await settle()

		expect(JSON.parse(String(fetch.mock.calls[0][1]?.body))).toEqual({
			messages: { "home.title": { en: "Welcome back" } },
		})
		expect(field<HTMLAnchorElement>(root, ".save-status a").href).toBe(answer.url)
		expect(rowKeys(root)).toEqual(["files.count", "home.greeting", "home.title"])
		expect(field(root, ".entry.current td").textContent).toBe("Welcome back")
	})

	it("says which limit stopped a save", async () => {
		const error = "You made 30 writes in the last hour. Try again in 12 minutes."

		vi.stubGlobal(
			"fetch",
			vi.fn<typeof globalThis.fetch>(async () => Response.json({ error }, { status: 429 })),
		)

		const root = await mountStudio()

		await open(root, "home.title")
		await enter(field<HTMLTextAreaElement>(root, "#message-en"), "Welcome back")
		field<HTMLButtonElement>(root, ".save-bar .primary").click()
		await settle()

		expect(field(root, ".save-status").textContent).toBe(
			`Not saved. ${error} Your edits stay in this tab until you reload.`,
		)
	})

	it("shows a reader every message without editors", async () => {
		const root = await mountStudio("read")

		await open(root, "home.title")

		expect(root.querySelectorAll("textarea")).toHaveLength(0)
		expect(root.querySelector(".save-bar")).toBeNull()
		expect([...root.querySelectorAll(".message .text")].map((text) => text.textContent)).toEqual([
			"Welcome",
			"歡迎",
			"Bienvenue {",
		])
	})
})
