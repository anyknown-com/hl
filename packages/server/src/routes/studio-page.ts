import type { Context } from "hono"
import { html } from "hono/html"
import type { AppEnv } from "../types"

export function studioPage(c: Context<AppEnv>) {
	const { login, access } = c.var.session

	return c.html(html`<!doctype html>
		<title>hl studio</title>
		<p>Signed in as ${login}, with ${access} access.</p>`)
}
