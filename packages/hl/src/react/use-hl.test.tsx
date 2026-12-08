import { act, render, screen } from "@testing-library/react"
import { expect, it } from "vitest"
import { HlProvider, useHl, useLocale } from "."
import { createHl } from ".."

const locales = ["en", "ja"]

function Title() {
	const hl = useHl()
	const [locale] = useLocale()

	return <h1>{`${locale}: ${hl.format("home.title")}`}</h1>
}

it("re-renders when the locale changes", async () => {
	const hl = await createHl({
		project: "loop",
		target: "web",
		locales,
		sourceLocale: "en",
		fallbackLocale: "en",
		bundles: {
			en: async () => ({ builtAt: "2026-12-01T00:00:00Z", messages: { "home.title": "Hello" } }),
			ja: async () => ({ builtAt: "2026-12-01T00:00:00Z", messages: { "home.title": "こんにちは" } }),
		},
	})

	render(
		<HlProvider hl={hl} locales={locales}>
			<Title />
		</HlProvider>,
	)
	expect(screen.getByRole("heading").textContent).toBe("en: Hello")
	await act(() => hl.setLocale("ja"))
	expect(screen.getByRole("heading").textContent).toBe("ja: こんにちは")
})
