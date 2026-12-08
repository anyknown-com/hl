import type { Browser } from "./browser"
import { approveConsent } from "./approve-consent"

export async function logInToClient(
	browser: Browser,
	authorizeUrl: string | URL,
	code: string,
): Promise<URL> {
	const github = await approveConsent(browser, authorizeUrl)
	const state = github.searchParams.get("state")
	const callback = await browser.go(`/oauth/github/callback?code=${code}&state=${state}`)

	return new URL(callback.headers.get("location") ?? "")
}
