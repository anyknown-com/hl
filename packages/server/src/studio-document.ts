import { html, raw } from "hono/html"
import { script, style } from "../dist/studio.js"

export function studioDocument(login: string, access: string, repo: string) {
	return html`<!doctype html>
		<html lang="en">
			<head>
				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<title>hl studio</title>
				<style>
					${raw(style)}
				</style>
				<script type="module">
					${raw(script)}
				</script>
			</head>
			<body data-login="${login}" data-access="${access}" data-repo="${repo}">
				<div id="studio"><p class="notice">Loading the catalog…</p></div>
			</body>
		</html>`
}
