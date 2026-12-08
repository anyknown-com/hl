// @vitest-environment node
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { MessageSyntaxError, argumentNames, formatMessage, formatToParts, parseMessage } from "."
import type { MessageArgs, MessagePart } from "."

type Fixtures = {
	format: { locale: string; message: string; args: MessageArgs; expected: string; parts?: MessagePart[] }[]
	parseErrors: { message: string }[]
	argNames: { message: string; names: string[] }[]
}

const fixtures: Fixtures = JSON.parse(
	readFileSync(new URL("../../../../fixtures/messages.json", import.meta.url), "utf8"),
)

describe("message fixtures", () => {
	it.each(fixtures.format)(
		"formats $message in $locale with $args",
		({ locale, message, args, expected }) => {
			expect(formatMessage(parseMessage(message), locale, args)).toBe(expected)
		},
	)

	it.each(fixtures.format.filter((fixture) => fixture.parts))(
		"formats $message in $locale to parts",
		({ locale, message, args, parts }) => {
			expect(formatToParts(parseMessage(message), locale, args)).toEqual(parts)
		},
	)

	it.each(fixtures.parseErrors)("rejects $message", ({ message }) => {
		expect(() => parseMessage(message)).toThrow(MessageSyntaxError)
	})

	it.each(fixtures.argNames)("names the arguments of $message", ({ message, names }) => {
		expect(argumentNames(parseMessage(message))).toEqual(names)
	})
})
