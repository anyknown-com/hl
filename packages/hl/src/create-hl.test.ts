import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { createHl } from "."
import type { Bundle, HlOptions, Manifest } from "."

const BUILT = "2026-12-01T00:00:00Z"
const BASE = "https://hl.test/loop/web"

const bundle = (messages: Record<string, string>, builtAt = BUILT): Bundle => ({ builtAt, messages })

const options: HlOptions = {
	project: "loop",
	target: "web",
	baseUrl: "https://hl.test",
	locales: ["zh-Hant", "en"],
	sourceLocale: "zh-Hant",
	fallbackLocale: "en",
	bundles: {
		"zh-Hant": async () => bundle({ "home.hello": "你好，{name}", "home.source": "只在來源" }),
		en: async () => bundle({ "home.hello": "Hello, {name}", "home.bye": "Bye" }),
	},
}

const manifest = (hash: string, builtAt = BUILT): Manifest => ({
	version: 1,
	published: builtAt,
	builtAt,
	locales: { en: hash },
})

let routes: Record<string, (init?: RequestInit) => Response>

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async (url, init) =>
	(routes[url] ?? (() => new Response(null, { status: 404 })))(init),
)

const settle = () => new Promise((resolve) => setTimeout(resolve))

const storeRemote = (messages: Record<string, string>) => {
	localStorage.setItem("hl:loop/web", JSON.stringify({ etag: '"e1"', manifest: manifest("h1") }))
	localStorage.setItem("hl:loop/web/en", JSON.stringify({ ...bundle(messages), hash: "h1" }))
}

beforeEach(() => {
	localStorage.clear()
	routes = {}
	vi.stubGlobal("fetch", fetchMock)
	vi.stubGlobal("navigator", { languages: ["en-US"] })
})

afterEach(() => {
	fetchMock.mockClear()
	vi.unstubAllGlobals()
})

it("shows bundled text first, with no network", async () => {
	fetchMock.mockRejectedValueOnce(new TypeError("offline"))

	const hl = await createHl(options)

	expect(hl.locale()).toBe("en")
	expect(hl.format("home.hello", { name: "Ada" })).toBe("Hello, Ada")
	expect(hl.formatToParts("home.hello", { name: "Ada" })).toEqual([
		{ type: "literal", value: "Hello, " },
		{ type: "argument", name: "name", value: "Ada" },
	])
	await settle()
	expect(hl.format("home.source")).toBe("只在來源")
	expect(hl.format("home.missing")).toBe("home.missing")
	expect(hl.has("home.missing")).toBe(false)
})

it("downloads a new hash, stores it and notifies", async () => {
	const hl = await createHl(options)
	const listener = vi.fn<() => void>()

	await settle()
	hl.subscribe(listener)
	routes[`${BASE}/manifest.json`] = () => Response.json(manifest("h2"), { headers: { ETag: '"e2"' } })
	routes[`${BASE}/v/h2/en.json`] = () => Response.json(bundle({ "home.hello": "Hi, {name}" }))
	await hl.refresh()

	expect(listener).toHaveBeenCalledTimes(1)
	expect(hl.format("home.hello", { name: "Ada" })).toBe("Hi, Ada")
	expect(JSON.parse(localStorage.getItem("hl:loop/web/en") ?? "")).toMatchObject({
		hash: "h2",
		builtAt: BUILT,
	})
})

it("keeps the stored text on 304", async () => {
	storeRemote({ "home.hello": "Hi, {name}" })
	routes[`${BASE}/manifest.json`] = (init) =>
		new Response(null, { status: new Headers(init?.headers).get("If-None-Match") === '"e1"' ? 304 : 500 })

	const hl = await createHl(options)

	expect(hl.format("home.hello", { name: "Ada" })).toBe("Hi, Ada")
	await settle()
	expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([`${BASE}/manifest.json`])
	expect(hl.format("home.hello", { name: "Ada" })).toBe("Hi, Ada")
})

it("falls back to bundled text when a remote message does not parse or has other arguments", async () => {
	storeRemote({ "home.hello": "Hi, {nome}", "home.bye": "Bye {" })
	fetchMock.mockRejectedValueOnce(new TypeError("offline"))

	const hl = await createHl(options)

	expect(hl.format("home.hello", { name: "Ada" })).toBe("Hello, Ada")
	expect(hl.format("home.bye")).toBe("Bye")
})

it("ignores a manifest built before the bundle and drops the stored remote", async () => {
	storeRemote({ "home.hello": "Hi, {name}" })
	routes[`${BASE}/manifest.json`] = () => Response.json(manifest("h0", "2026-11-01T00:00:00Z"))

	const hl = await createHl(options)

	await settle()
	expect(fetchMock).toHaveBeenCalledTimes(1)
	expect(hl.format("home.hello", { name: "Ada" })).toBe("Hello, Ada")
	expect(localStorage.getItem("hl:loop/web/en")).toBe("null")
})

it("remembers the chosen locale over the browser languages", async () => {
	const first = await createHl({ ...options, baseUrl: undefined })

	await first.setLocale("zh-TW")

	const second = await createHl({ ...options, baseUrl: undefined })

	expect(second.locale()).toBe("zh-Hant")
	expect(second.format("home.hello", { name: "Ada" })).toBe("你好，Ada")
	expect(document.documentElement.lang).toBe("zh-Hant")
})
