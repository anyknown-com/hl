import type { Browser } from "./browser"

export async function approveConsent(
	browser: Browser,
	authorizeUrl: string | URL,
	decision = "approve",
): Promise<URL> {
	const page = await (await browser.go(authorizeUrl)).text()
	const handle = page.match(/name="handle" value="([^"]+)"/)?.[1] ?? ""
	const body = new URLSearchParams({ handle, decision })
	const answer = await browser.go("/oauth/authorize", { method: "POST", body })

	return new URL(answer.headers.get("location") ?? "")
}
