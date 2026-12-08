// @vitest-environment node
import { expect, it } from "vitest"
import { negotiate } from "./negotiate"

const supported = ["en", "zh-Hant", "zh-Hans", "ja"]

it.each([
	["zh-TW", "zh-Hant"],
	["zh-HK", "zh-Hant"],
	["zh-MO", "zh-Hant"],
	["zh-Hant-HK", "zh-Hant"],
	["zh", "zh-Hant"],
	["zh-CN", "zh-Hans"],
	["zh-SG", "zh-Hans"],
	["zh-Hans-HK", "zh-Hans"],
	["en-GB", "en"],
	["fr-FR", "en"],
])("maps %s to %s", (tag, locale) => {
	expect(negotiate([tag], supported, "en")).toBe(locale)
})

it("takes the first candidate that matches", () => {
	expect(negotiate([undefined, "fr", "zh-TW", "en"], supported, "en")).toBe("zh-Hant")
})

it("keeps Chinese when only one script is supported", () => {
	expect(negotiate(["zh-CN"], ["en", "zh-Hant"], "en")).toBe("zh-Hant")
})
