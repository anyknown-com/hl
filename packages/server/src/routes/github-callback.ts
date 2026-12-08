import type { Context } from "hono"
import { CALLBACK_PATH } from "../constants"
import { checkAccess, oauthToken } from "../github"
import { loginFlows, takeLoginState } from "../login"
import type { AppEnv } from "../types"

export async function githubCallback(c: Context<AppEnv>): Promise<Response> {
	const login = await takeLoginState(c)
	const code = c.req.query("code")

	if (login === undefined || code === undefined) {
		return c.text("This login expired or started in another browser. Log in again.", 400)
	}

	const redirect = `${c.env.ORIGIN}${CALLBACK_PATH}`
	const tokens = await oauthToken(c.env, { code, code_verifier: login.verifier, redirect_uri: redirect })

	if (tokens === undefined) return c.text("GitHub did not accept the login. Log in again.", 400)

	const grant = await checkAccess(c.env, tokens.accessToken)

	if (grant === undefined) return c.text("This GitHub account has no access to this hl server.", 403)

	return loginFlows[login.flow](c, grant, tokens, login)
}
