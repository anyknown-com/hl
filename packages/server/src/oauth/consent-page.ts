import type { ConsentDescription } from "@cloudflare/workers-oauth-provider"
import { html, raw } from "hono/html"
import { askedScopes } from "./asked-scopes"
import { CLIENT_NAME_MAX, CONSENT_STYLE } from "./constants"

const shortName = (name: string) => {
	const chars = [...name]

	return chars.length > CLIENT_NAME_MAX ? `${chars.slice(0, CLIENT_NAME_MAX).join("")}…` : name
}

export function consentPage(
	details: ConsentDescription,
	handle: string,
	repo: string,
	nonce: string,
): ReturnType<typeof html> {
	const { clientName, redirectHost, redirectUri, redirectIsLoopback, scope } = details
	const edits = askedScopes(scope).includes("write")

	const loopback = redirectIsLoopback
		? html`<p class="warn">
				This sends access to an app on your computer. Continue only if you just started to connect from it.
			</p>`
		: ""

	const readOnly = edits ? html`<button name="decision" value="read">Allow read only</button>` : ""

	return html`<!doctype html>
		<html lang="en">
			<meta charset="utf-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<title>Send access to ${redirectHost}?</title>
			<style nonce="${nonce}">
				${raw(CONSENT_STYLE)}
			</style>
			<main>
				<h1>Send access to ${redirectHost}?</h1>
				<p><code>${redirectUri}</code></p>
				${loopback}
				<p>The app calls itself “<bdi>${shortName(clientName)}</bdi>”.</p>
				<p>It registered itself, so hl cannot check this name.</p>
				<p>It asks to ${edits ? "read and edit" : "read"} the messages of ${repo} as you.</p>
				<p>When you allow it, you log in with GitHub next.</p>
				<form method="post">
					<input type="hidden" name="handle" value="${handle}" />
					<button name="decision" value="approve">${edits ? "Allow read and edit" : "Allow"}</button>
					${readOnly}
					<button name="decision" value="deny">Deny</button>
				</form>
			</main>
		</html>`
}
