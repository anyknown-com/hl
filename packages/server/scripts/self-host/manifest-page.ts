import { html } from "hono/html"

export async function manifestPage(action: string, manifest: object): Promise<string> {
	const page = await html`<!doctype html>
		<meta charset="utf-8" />
		<title>Create the GitHub App</title>
		<form method="post" action="${action}">
			<input type="hidden" name="manifest" value="${JSON.stringify(manifest)}" />
			<button>Create the GitHub App on GitHub</button>
		</form>
		<script>
			document.forms[0].submit()
		</script>`

	return String(page)
}
