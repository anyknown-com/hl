import { html, raw } from "hono/html"
import { script, style } from "../dist/studio.js"

export function studioDocument(
	nonce: string,
	login: string,
	access: string,
	repo: string,
	branch: string,
	translates: boolean,
) {
	return html`<!doctype html>
		<html lang="en">
			<head>
				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<meta name="color-scheme" content="light dark" />
				<title>hl studio</title>
				<style nonce="${nonce}">
					${raw(style)}
				</style>
				<script type="module" nonce="${nonce}">
					${raw(script)}
				</script>
			</head>
			<body
				data-login="${login}"
				data-access="${access}"
				data-repo="${repo}"
				data-branch="${branch}"
				data-translates="${String(translates)}"
			>
				<div id="studio"><p class="loading" role="status">Loading the catalog…</p></div>
			</body>
		</html>`
}
