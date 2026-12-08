import type { Context } from "hono"
import { studioDocument } from "../studio-document"
import type { AppEnv } from "../types"

export function studioPage(c: Context<AppEnv>) {
	const { login, access } = c.var.session

	return c.html(studioDocument(login, access, c.env.REPO, c.env.BRANCH))
}
