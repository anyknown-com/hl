import type { ConsentDescription } from "@cloudflare/workers-oauth-provider"
import { html, raw } from "hono/html"
import { CONSENT_STYLE } from "./constants"

export function consentPage(
	details: ConsentDescription,
	handle: string,
	repo: string,
): ReturnType<typeof html> {
	const { clientName, redirectHost, redirectUri, redirectIsLoopback } = details

	const loopback = redirectIsLoopback
		? html`<p class="warn">
				This sends access to an app on your computer. Continue only if you just started to connect from it.
			</p>`
		: ""

	return html`<!doctype html>
		<html lang="en">
			<meta charset="utf-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<title>Allow ${clientName}?</title>
			<style>
				${raw(CONSENT_STYLE)}
			</style>
			<main>
				<h1>Allow ${clientName} to use hl?</h1>
				<p>
					<strong>${clientName}</strong> wants to read and edit the messages of ${repo} as you. This app
					registered itself, so hl cannot verify its name.
				</p>
				<p>Access goes to <strong>${redirectHost}</strong>:</p>
				<p><code>${redirectUri}</code></p>
				${loopback}
				<p>When you allow it, you log in with GitHub next.</p>
				<form method="post">
					<input type="hidden" name="handle" value="${handle}" />
					<button name="decision" value="approve">Allow</button>
					<button name="decision" value="deny">Deny</button>
				</form>
			</main>
		</html>`
}
