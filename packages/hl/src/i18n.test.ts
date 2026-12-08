/* oxlint-disable max-lines -- seeded 0.1.0 tests, replaced when the client moves to the new layout */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createI18n, type I18nOptions, type Manifest } from "./index"

const BASE = "https://i18n.example.test/api/v1/projects/web"

const MANIFEST: Manifest = {
	source_locale: "en",
	locales: ["en", "zh-TW"],
	version: 3,
	published_at: 1_791_158_400_000,
	etags: { en: '"e-en"', "zh-TW": '"e-zh"' },
}

type Route = (init: RequestInit | undefined) => Response | Promise<Response>
let routes: Record<string, Route>

const fetchMock = vi.fn<typeof fetch>((input, init) => {
	const route = routes[String(input)]

	return Promise.resolve(route ? route(init) : new Response("missing", { status: 404 }))
})

const json = (body: unknown, etag?: string) => Response.json(body, { headers: etag ? { etag } : {} })

const ifNoneMatch = (init: RequestInit | undefined) => new Headers(init?.headers).get("if-none-match")

const calls = (path: string) => fetchMock.mock.calls.filter(([url]) => url === `${BASE}${path}`)

// Responses the test releases by hand, in whatever order it wants them to land.
function held() {
	const resolvers: ((res: Response) => void)[] = []
	const route: Route = () => new Promise((resolve) => resolvers.push(resolve))

	return { route, release: (i: number, res: Response) => resolvers[i]!(res) }
}

const options = (extra: Partial<I18nOptions> = {}): I18nOptions => ({
	baseUrl: "https://i18n.example.test/",
	project: "web",
	fallbackLocale: "en",
	bundled: {
		en: { hello: "Hello {name}", only_en: "English only", both: "en both" },
		"zh-TW": { hello: "你好 {name}", both: "zh both" },
	},
	detect: () => [],
	...extra,
})

function clearCookies() {
	for (const part of document.cookie.split(";")) {
		const name = part.split("=")[0]?.trim()

		if (name) document.cookie = `${name}=; path=/; max-age=0`
	}
}

beforeEach(() => {
	localStorage.clear()
	clearCookies()
	routes = {}
	vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
	fetchMock.mockClear()
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

describe("t", () => {
	it("falls back remote(current) → bundled(current) → bundled(fallback) → key", async () => {
		routes[`${BASE}/manifest.json`] = () => json(MANIFEST)
		routes[`${BASE}/locales/zh-TW.json`] = () => json({ remote: "遠端", both: "remote both" })
		const i18n = createI18n(options({ detect: () => ["zh-TW"] }))

		await i18n.refresh()

		expect(i18n.t("remote")).toBe("遠端")
		expect(i18n.t("both")).toBe("remote both")
		expect(i18n.t("hello", { name: "Ann" })).toBe("你好 Ann")
		expect(i18n.t("only_en")).toBe("English only")
		expect(i18n.t("nope.key")).toBe("nope.key")
		expect(i18n.t("constructor")).toBe("constructor")
	})

	it("interpolates every occurrence, single level, leaves unknown placeholders", () => {
		const i18n = createI18n(options({ bundled: { en: { k: "{a}+{a} {b} {missing}" } } }))

		expect(i18n.t("k", { a: 1, b: "x" })).toBe("1+1 x {missing}")
	})
})

describe("initial locale", () => {
	it("prefers localStorage, then cookie, then detect()", () => {
		const supported = { detect: () => ["zh-HK"] }

		expect(createI18n(options(supported)).getState().locale).toBe("zh-TW")

		document.cookie = "hl.locale=en; path=/"
		expect(createI18n(options(supported)).getState().locale).toBe("en")

		localStorage.setItem("hl.locale", "zh-TW")
		document.cookie = "hl.locale=en; path=/"
		expect(createI18n(options(supported)).getState().locale).toBe("zh-TW")
	})

	it("defaults to navigator.languages", () => {
		vi.spyOn(navigator, "languages", "get").mockReturnValue(["zh-Hant-TW", "en"])
		expect(createI18n(options({ detect: undefined })).getState().locale).toBe("zh-TW")
	})
})

describe("remote dictionaries", () => {
	it("caches with the ETag; the next start uses the cache and skips an unchanged locale", async () => {
		routes[`${BASE}/manifest.json`] = () => json(MANIFEST)
		routes[`${BASE}/locales/en.json`] = () => json({ greet: "Hi (remote)" }, '"e-en"')
		await createI18n(options()).refresh()
		expect(calls("/locales/en.json")).toHaveLength(1)

		const next = createI18n(options())

		expect(next.t("greet")).toBe("Hi (remote)")
		await next.refresh()
		expect(calls("/locales/en.json")).toHaveLength(1)
		expect(next.t("greet")).toBe("Hi (remote)")
	})

	it("revalidates with If-None-Match and keeps the cache on 304", async () => {
		routes[`${BASE}/locales/en.json`] = () => json({ greet: "cached" }, '"e-old"')
		await createI18n(options()).refresh()

		routes[`${BASE}/locales/en.json`] = (init) =>
			ifNoneMatch(init) === '"e-old"'
				? new Response(null, { status: 304 })
				: json({ greet: "refetched" }, '"e-new"')
		const i18n = createI18n(options())

		await i18n.refresh()

		expect(ifNoneMatch(calls("/locales/en.json")[1]?.[1])).toBe('"e-old"')
		expect(i18n.t("greet")).toBe("cached")
	})

	it("refetches when the manifest ETag moved, and notifies", async () => {
		routes[`${BASE}/locales/en.json`] = () => json({ greet: "v1" }, '"e-v1"')
		await createI18n(options()).refresh()

		routes[`${BASE}/manifest.json`] = () => json(MANIFEST)
		routes[`${BASE}/locales/en.json`] = () => json({ greet: "v2" }, '"e-en"')
		const i18n = createI18n(options())
		const listener = vi.fn<() => void>()

		i18n.subscribe(listener)
		expect(i18n.t("greet")).toBe("v1")
		await i18n.refresh()

		expect(i18n.t("greet")).toBe("v2")
		expect(listener).toHaveBeenCalled()
	})

	it("a remote string whose en source changed does not override the bundle", async () => {
		routes[`${BASE}/manifest.json`] = () => json(MANIFEST)
		routes[`${BASE}/locales/en.json`] = () => json({ both: "old en both", hello: "Hello {name}" })
		routes[`${BASE}/locales/zh-TW.json`] = () =>
			json({ both: "舊的 both", hello: "嗨 {name}", remote: "遠端" })
		const zh = createI18n(options({ detect: () => ["zh-TW"] }))

		await zh.refresh()

		expect(zh.t("both")).toBe("zh both")
		expect(zh.t("hello", { name: "Ann" })).toBe("嗨 Ann")
		expect(zh.t("remote")).toBe("遠端")

		const en = createI18n(options({ detect: () => ["en"] }))

		await en.refresh()

		expect(en.t("both")).toBe("en both")
	})

	it("a cached string from an older bundle does not override the new bundle on the first load", async () => {
		routes[`${BASE}/manifest.json`] = () => json(MANIFEST)
		routes[`${BASE}/locales/zh-TW.json`] = () => json({ both: "舊的 both", remote: "遠端" }, '"e-zh"')
		await createI18n(options({ detect: () => ["zh-TW"] })).refresh()

		expect(createI18n(options({ detect: () => ["zh-TW"] })).t("both")).toBe("舊的 both")

		const next = createI18n(
			options({
				bundled: { en: { both: "new en both" }, "zh-TW": { both: "新的 both" } },
				detect: () => ["zh-TW"],
			}),
		)

		expect(next.t("both")).toBe("新的 both")
		expect(next.t("remote")).toBe("遠端")
	})

	it("stays silent and on bundled text when the service fails", async () => {
		fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"))
		routes[`${BASE}/locales/en.json`] = () => new Response("boom", { status: 500 })
		const i18n = createI18n(options())

		await expect(i18n.refresh()).resolves.toBeUndefined()
		expect(i18n.t("both")).toBe("en both")
	})

	it("does not fetch a locale the release does not contain", async () => {
		routes[`${BASE}/manifest.json`] = () => json({ ...MANIFEST, locales: ["zh-TW"] })
		await createI18n(options()).refresh()
		expect(calls("/locales/en.json")).toHaveLength(0)
	})

	it("keeps the caches of two services apart, even for the same project", async () => {
		routes[`${BASE}/manifest.json`] = () => json({ ...MANIFEST, locales: ["en", "zh-TW", "ja"] })
		routes[`${BASE}/locales/ja.json`] = () => json({ both: "ja remote" }, '"e-ja"')
		await createI18n(options({ detect: () => ["ja"] })).refresh()

		const other = createI18n(options({ baseUrl: "https://other.example.test", detect: () => ["ja"] }))

		expect(other.getState().locale).toBe("en")
		expect(other.t("both")).toBe("en both")

		const same = createI18n(options({ baseUrl: "https://i18n.example.test", detect: () => ["ja"] }))

		expect(same.getState().locale).toBe("ja")
		expect(same.t("both")).toBe("ja remote")
	})

	it("commits only the newest dictionary response when an older one lands last", async () => {
		const dict = held()

		routes[`${BASE}/locales/zh-TW.json`] = dict.route
		const i18n = createI18n(options())
		const older = i18n.setLocale("zh-TW")
		const newer = i18n.setLocale("zh-TW")

		await vi.waitFor(() => expect(calls("/locales/zh-TW.json")).toHaveLength(2))

		dict.release(1, json({ both: "new" }, '"e-new"'))
		await newer
		dict.release(0, json({ both: "old" }, '"e-old"'))
		await older

		expect(i18n.t("both")).toBe("new")
		expect(createI18n(options()).t("both")).toBe("new")
	})

	it("ignores a manifest that lands after a newer refresh's", async () => {
		const manifests = held()

		routes[`${BASE}/manifest.json`] = manifests.route
		routes[`${BASE}/locales/ja.json`] = () => json({ both: "ja remote" })
		const i18n = createI18n(options({ detect: () => ["ja"] }))
		const older = i18n.refresh()
		const newer = i18n.refresh()

		await vi.waitFor(() => expect(calls("/manifest.json")).toHaveLength(2))

		manifests.release(1, json({ ...MANIFEST, version: 4, locales: ["en", "zh-TW", "ja"] }))
		await newer
		manifests.release(0, json(MANIFEST))
		await older

		expect(i18n.getState()).toMatchObject({ locale: "ja", supported: ["en", "zh-TW", "ja"] })
		expect(i18n.t("both")).toBe("ja remote")
		expect(createI18n(options({ detect: () => ["ja"] })).getState().locale).toBe("ja")
	})

	it("re-negotiates when the manifest adds a locale the visitor prefers", async () => {
		routes[`${BASE}/manifest.json`] = () => json({ ...MANIFEST, locales: ["en", "zh-TW", "ja"] })
		routes[`${BASE}/locales/ja.json`] = () => json({ both: "ja remote" })
		const i18n = createI18n(options({ detect: () => ["ja-JP"] }))

		expect(i18n.getState().locale).toBe("en")

		await i18n.refresh()
		expect(i18n.getState()).toMatchObject({ locale: "ja", supported: ["en", "zh-TW", "ja"] })
		expect(i18n.t("both")).toBe("ja remote")
	})
})

describe("setLocale", () => {
	it("remembers the choice in localStorage and a cookie, then loads it", async () => {
		const cookie = vi.spyOn(document, "cookie", "set")

		routes[`${BASE}/locales/zh-TW.json`] = () => json({ both: "遠端" })
		const i18n = createI18n(options())

		await i18n.setLocale("zh-HK")

		expect(i18n.getState().locale).toBe("zh-TW")
		expect(localStorage.getItem("hl.locale")).toBe("zh-TW")
		expect(cookie).toHaveBeenCalledWith("hl.locale=zh-TW; path=/; max-age=31536000; SameSite=Lax")
		expect(document.documentElement.lang).toBe("zh-Hant")
		expect(i18n.t("both")).toBe("遠端")
		expect(createI18n(options()).getState().locale).toBe("zh-TW")
	})

	it("honours a custom storageKey", async () => {
		const i18n = createI18n(options({ storageKey: "app.lang" }))

		await i18n.setLocale("zh-TW")
		expect(localStorage.getItem("app.lang")).toBe("zh-TW")
		expect(document.cookie).toContain("app.lang=zh-TW")
	})
})

describe("followSystem", () => {
	it("forgets the remembered choice and goes back to the browser's languages", async () => {
		const i18n = createI18n(options({ detect: () => ["en"] }))

		await i18n.setLocale("zh-TW")

		expect(i18n.getState()).toMatchObject({ locale: "zh-TW", chosen: true })

		await i18n.followSystem()

		expect(i18n.getState()).toMatchObject({ locale: "en", chosen: false })
		expect(localStorage.getItem("hl.locale")).toBeNull()
		expect(document.cookie).not.toContain("hl.locale=zh-TW")
		expect(createI18n(options({ detect: () => ["en"] })).getState().chosen).toBe(false)
	})
})

describe("html lang", () => {
	it("is set from the locale on start and on every change", async () => {
		const i18n = createI18n(options({ detect: () => ["zh-HK"] }))

		expect(document.documentElement.lang).toBe("zh-Hant")

		await i18n.setLocale("en")

		expect(document.documentElement.lang).toBe("en")

		await i18n.followSystem()

		expect(document.documentElement.lang).toBe("zh-Hant")
	})
})

describe("hydrate", () => {
	it("takes the server's locale and messages without remembering or re-negotiating", async () => {
		routes[`${BASE}/manifest.json`] = () => json(MANIFEST)
		const i18n = createI18n(options({ detect: () => ["en"] }))

		i18n.hydrate("zh-TW", { both: "server" })

		expect(i18n.t("both")).toBe("server")
		expect(localStorage.getItem("hl.locale")).toBeNull()
		await i18n.refresh()
		expect(i18n.getState().locale).toBe("zh-TW")
	})

	it("keeps the hydrated messages over an older cache when revalidation fails", async () => {
		routes[`${BASE}/locales/zh-TW.json`] = () => json({ both: "cached" }, '"e-old"')
		await createI18n(options({ detect: () => ["zh-TW"] })).refresh()

		routes[`${BASE}/manifest.json`] = () => new Response("boom", { status: 500 })
		routes[`${BASE}/locales/zh-TW.json`] = () => new Response("boom", { status: 500 })
		const i18n = createI18n(options())

		i18n.hydrate("zh-TW", { both: "hydrated" })
		await i18n.refresh()

		expect(i18n.t("both")).toBe("hydrated")
		expect(ifNoneMatch(calls("/locales/zh-TW.json")[1]?.[1])).toBeNull()
		await i18n.setLocale("en")
		await i18n.setLocale("zh-TW")
		expect(i18n.t("both")).toBe("hydrated")
	})
})

describe("supported locales", () => {
	// Shared with the Swift package: manifest order, then bundled in declared order, then the
	// fallback, first occurrence wins.
	it("puts bundled locales in declared order, so a bare `zh` lands on the first Chinese one", () => {
		localStorage.setItem("hl.locale", "zh")
		const i18n = createI18n(options({ bundled: { en: {}, "zh-TW": {}, "zh-CN": {} } }))

		expect(i18n.getState()).toMatchObject({ locale: "zh-TW", supported: ["en", "zh-TW", "zh-CN"] })
	})

	it("includes the fallback, so `en-AU` matches it before a published `en-US`", async () => {
		routes[`${BASE}/manifest.json`] = () => json({ ...MANIFEST, locales: ["en-US"] })
		const i18n = createI18n(options({ bundled: {}, detect: () => ["en-AU"] }))

		await i18n.refresh()
		expect(i18n.getState()).toMatchObject({ locale: "en", supported: ["en-US", "en"] })
	})
})

const deny = () => {
	throw new DOMException("denied", "SecurityError")
}

describe("storage unavailable", () => {
	it("works when localStorage and cookies throw (private mode)", async () => {
		vi.spyOn(globalThis, "localStorage", "get").mockImplementation(() => {
			throw new DOMException("denied", "SecurityError")
		})
		vi.stubGlobal("document", {
			get cookie() {
				return deny()
			},
			set cookie(_: string) {
				deny()
			},
			documentElement: {},
		})
		routes[`${BASE}/manifest.json`] = () => json(MANIFEST)
		routes[`${BASE}/locales/zh-TW.json`] = () => json({ both: "遠端" }, '"e-zh"')

		const i18n = createI18n(options({ detect: () => ["zh-TW"] }))

		await i18n.refresh()
		expect(i18n.t("both")).toBe("遠端")
		await i18n.setLocale("en")
		expect(i18n.getState().locale).toBe("en")
	})

	it("works without window, document or navigator (SSR)", async () => {
		vi.stubGlobal("localStorage", undefined)
		vi.stubGlobal("document", undefined)
		vi.stubGlobal("navigator", undefined)
		routes[`${BASE}/locales/en.json`] = () => json({ both: "remote" })

		const i18n = createI18n(options({ detect: undefined }))

		expect(i18n.getState().locale).toBe("en")
		await i18n.setLocale("zh-TW")
		expect(i18n.t("both")).toBe("zh both")
	})
})
