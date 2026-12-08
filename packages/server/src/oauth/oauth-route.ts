import { AuthorizationError } from "@cloudflare/workers-oauth-provider"
import type { Context } from "hono"
import type { AppEnv } from "../types"

type Handler = (c: Context<AppEnv>) => Promise<Response>

const failure = (c: Context<AppEnv>, error: unknown) => {
	if (!(error instanceof AuthorizationError)) throw error

	return error.redirectTo === undefined ? c.text(error.description, 400) : c.redirect(error.redirectTo)
}

export function oauthRoute(handler: Handler): Handler {
	return (c) => handler(c).catch((error: unknown) => failure(c, error))
}
