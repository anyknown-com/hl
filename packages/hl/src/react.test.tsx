import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { Suspense, use, type ReactNode } from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { createI18n, type I18nOptions } from "./index"
import { I18nProvider, useLocale, useT } from "./react"

const BASE = "https://i18n.example.test/api/v1/projects/web"
const fetchMock = vi.fn<typeof fetch>()

const options = (): I18nOptions => ({
	baseUrl: "https://i18n.example.test",
	project: "web",
	fallbackLocale: "en",
	bundled: { en: { title: "Hello {name}" }, "zh-TW": { title: "你好 {name}" } },
	detect: () => ["en-US"],
})

function Page() {
	const t = useT()
	const [locale, setLocale, supported] = useLocale()

	return (
		<main>
			<h1>{t("title", { name: "Ann" })}</h1>
			<p>{`${locale} of ${supported.join(",")}`}</p>
			<button onClick={() => void setLocale(locale === "en" ? "zh-TW" : "en")}>switch</button>
		</main>
	)
}

beforeEach(() => {
	localStorage.clear()
	fetchMock.mockImplementation((input) =>
		Promise.resolve(
			String(input) === `${BASE}/locales/zh-TW.json`
				? Response.json({ title: "嗨 {name}（遠端）" })
				: new Response(null, { status: 404 }),
		),
	)
	vi.stubGlobal("fetch", fetchMock)
})

afterEach(() => {
	cleanup()
	fetchMock.mockReset()
	vi.unstubAllGlobals()
})

it("renders bundled text and refreshes once mounted", async () => {
	render(
		<I18nProvider i18n={createI18n(options())}>
			<Page />
		</I18nProvider>,
	)
	expect(screen.getByRole("heading").textContent).toBe("Hello Ann")
	expect(screen.getByText("en of en,zh-TW")).toBeTruthy()
	await act(async () => {})
	expect(fetchMock).toHaveBeenCalledWith(`${BASE}/manifest.json`)
})

it("switches locale, re-renders, and loads the remote dictionary", async () => {
	render(
		<I18nProvider i18n={createI18n(options())}>
			<Page />
		</I18nProvider>,
	)
	await act(async () => {
		fireEvent.click(screen.getByRole("button"))
	})
	expect(screen.getByRole("heading").textContent).toBe("嗨 Ann（遠端）")
	expect(localStorage.getItem("hl.locale")).toBe("zh-TW")

	await act(async () => {
		fireEvent.click(screen.getByRole("button"))
	})
	expect(screen.getByRole("heading").textContent).toBe("Hello Ann")
})

it("renders the server-negotiated locale and messages on both sides", () => {
	const props = { initialLocale: "zh-TW", initialMessages: { title: "SSR {name}" } }

	const html = renderToString(
		<I18nProvider i18n={createI18n(options())} {...props}>
			<Page />
		</I18nProvider>,
	)

	expect(html).toContain("SSR Ann")

	render(
		<I18nProvider i18n={createI18n(options())} {...props}>
			<Page />
		</I18nProvider>,
	)
	expect(screen.getByRole("heading").textContent).toBe("SSR Ann")
	expect(localStorage.getItem("hl.locale")).toBeNull()
})

// Suspends on the client until `gate` settles, so the subtree inside hydrates late.
function Gate({ gate, children }: { gate: Promise<void>; children: ReactNode }) {
	use(gate)

	return children
}

function Title() {
	const t = useT()

	return <h1>{t("title", { name: "Ann" })}</h1>
}

it("hydrates a late Suspense subtree with the server's text, then updates", async () => {
	const props = { initialLocale: "zh-TW", initialMessages: { title: "SSR {name}" } }

	const tree = (gate: Promise<void>) => (
		<I18nProvider i18n={createI18n(options())} {...props}>
			<Suspense fallback="…">
				<Gate gate={gate}>
					<Title />
				</Gate>
			</Suspense>
		</I18nProvider>
	)

	// `use` reads a promise React already knows is fulfilled synchronously, so the server renders it.
	const ready = Object.assign(Promise.resolve(), { status: "fulfilled", value: undefined })
	const container = document.createElement("div")

	container.innerHTML = renderToString(tree(ready))
	document.body.append(container)
	expect(container.textContent).toBe("SSR Ann")

	let open!: () => void
	const gate = new Promise<void>((resolve) => (open = resolve))
	const onRecoverableError = vi.fn<(error: unknown) => void>()
	const root = await act(async () => hydrateRoot(container, tree(gate), { onRecoverableError }))

	// The provider's refresh() has landed the remote dictionary before Title hydrates.
	await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(`${BASE}/locales/zh-TW.json`, expect.anything()))
	await act(async () => {})

	await act(async () => open())
	expect(onRecoverableError).not.toHaveBeenCalled()
	await waitFor(() => expect(container.textContent).toBe("嗨 Ann（遠端）"))
	act(() => root.unmount())
	container.remove()
})

it("throws outside the provider", () => {
	vi.spyOn(console, "error").mockImplementation(() => {})
	expect(() => render(<Page />)).toThrow(/outside I18nProvider/)
})
