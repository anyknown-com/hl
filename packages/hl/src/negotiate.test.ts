import { describe, expect, it } from "vitest"
import { negotiate, negotiateFromRequest, parseAcceptLanguage } from "./negotiate"

const ENZH = ["en", "zh-TW"]
const MANY = ["en", "zh-TW", "zh-CN", "ja", "pt-BR"]

describe("negotiate", () => {
	it.each<[string, (string | undefined)[], string[], string]>([
		["exact", ["zh-TW"], ENZH, "zh-TW"],
		["exact, case-insensitive", ["ZH-tw"], ENZH, "zh-TW"],
		["underscore separator", ["zh_TW"], ENZH, "zh-TW"],
		["strip region", ["en-GB"], ENZH, "en"],
		["zh-HK → zh-TW", ["zh-HK"], ENZH, "zh-TW"],
		["zh-MO → zh-TW", ["zh-MO"], ENZH, "zh-TW"],
		["zh-Hant → zh-TW", ["zh-Hant"], MANY, "zh-TW"],
		["zh-HK prefers zh-TW over bare zh", ["zh-HK"], ["en", "zh", "zh-TW"], "zh-TW"],
		["zh-Hant-TW prefers zh-TW over bare zh", ["zh-Hant-TW"], ["zh", "zh-TW"], "zh-TW"],
		["zh-HK takes bare zh without zh-TW", ["zh-HK"], ["en", "zh"], "zh"],
		["base language → regional supported", ["en"], ["en-US", "zh-TW"], "en-US"],
		["zh-HK prefers zh-TW over zh-CN", ["zh-HK"], ["en", "zh-CN", "zh-TW"], "zh-TW"],
		["zh-Hans-CN → zh-CN", ["zh-Hans-CN"], ["en", "zh-TW", "zh-CN"], "zh-CN"],
		["zh-SG → zh-CN", ["zh-SG"], MANY, "zh-CN"],
		["zh-CN with only zh-TW (product parity)", ["zh-CN"], ENZH, "zh-TW"],
		["bare zh with only zh-TW (product parity)", ["zh"], ENZH, "zh-TW"],
		["same language, other region", ["pt-PT"], MANY, "pt-BR"],
		["first candidate wins", ["ja", "en"], MANY, "ja"],
		["first matching candidate wins", ["ko", "fr", "zh-TW"], ENZH, "zh-TW"],
		["loose match on an earlier candidate beats exact later", ["en-AU", "zh-TW"], ENZH, "en"],
		["no candidates → fallback", [], ENZH, "en"],
		["nothing matches → fallback", ["ko", "fr"], ENZH, "en"],
		["empty and missing candidates skipped", [undefined, "", "zh-TW"], ENZH, "zh-TW"],
		["wildcard ignored", ["*"], ENZH, "en"],
		["returns supported casing", ["pt-br"], MANY, "pt-BR"],
	])("%s", (_name, candidates, supported, expected) => {
		expect(negotiate(candidates, supported, "en")).toBe(expected)
	})

	it("returns the fallback even when it is not in supported", () => {
		expect(negotiate(["ko"], ["ja"], "en")).toBe("en")
	})
})

describe("parseAcceptLanguage", () => {
	it("orders by q, keeps header order on ties, drops q=0", () => {
		expect(parseAcceptLanguage("fr;q=0.5, zh-TW, en;q=0.8, de;q=0, ja;q=0.8")).toEqual([
			"zh-TW",
			"en",
			"ja",
			"fr",
		])
	})

	it("handles a missing header", () => {
		expect(parseAcceptLanguage(null)).toEqual([])
	})
})

const req = (headers: Record<string, string>) => ({ headers: new Headers(headers) })

describe("negotiateFromRequest", () => {
	it("prefers the locale cookie over Accept-Language", () => {
		const r = req({ cookie: "a=1; hl.locale=zh-TW", "accept-language": "en-US,en;q=0.9" })

		expect(negotiateFromRequest(r, ENZH, "en")).toBe("zh-TW")
	})

	it("uses Accept-Language without a cookie", () => {
		expect(negotiateFromRequest(req({ "accept-language": "zh-HK,en;q=0.5" }), ENZH, "en")).toBe("zh-TW")
	})

	it("ignores an unsupported cookie value", () => {
		const r = req({ cookie: "hl.locale=ko", "accept-language": "zh-TW" })

		expect(negotiateFromRequest(r, ENZH, "en")).toBe("zh-TW")
	})

	it("reads a custom cookie name", () => {
		const r = req({ cookie: "app.lang=zh-TW" })

		expect(negotiateFromRequest(r, ENZH, "en", "app.lang")).toBe("zh-TW")
	})

	it("falls back with no hints", () => {
		expect(negotiateFromRequest(req({}), ENZH, "en")).toBe("en")
	})
})
