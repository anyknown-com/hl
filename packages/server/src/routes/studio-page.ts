import type { Context } from "hono"
import { BASE_POLICY } from "../guard"
import { studioDocument } from "../studio-document"
import type { AppEnv } from "../types"
import { translates } from "../write/translates"

export function studioPage(c: Context<AppEnv>) {
	const { login, access } = c.var.session
	const nonce = crypto.randomUUID()
	const sources = `script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'`

	c.header("content-security-policy", `${BASE_POLICY}; ${sources}`)

	return c.html(studioDocument(nonce, login, access, c.env.REPO, c.env.BRANCH, translates(c.env)))
}
