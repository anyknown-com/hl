import type { Context } from "hono"
import { setCookie } from "hono/cookie"
import { LOGIN_COOKIE, LOGIN_PREFIX, LOGIN_TTL_SECONDS } from "../constants"
import type { AppEnv, LoginFlow, LoginState } from "../types"
import { githubAuthorizeUrl } from "./github-authorize-url"
import { newVerifier } from "./new-verifier"

export async function beginLogin(c: Context<AppEnv>, flow: LoginFlow): Promise<Response> {
	const state = crypto.randomUUID()
	const login: LoginState = { ...flow, verifier: newVerifier() }

	await c.env.OAUTH_KV.put(`${LOGIN_PREFIX}${state}`, JSON.stringify(login), {
		expirationTtl: LOGIN_TTL_SECONDS,
	})
	setCookie(c, LOGIN_COOKIE, state, {
		prefix: "host",
		httpOnly: true,
		sameSite: "Lax",
		maxAge: LOGIN_TTL_SECONDS,
	})

	return c.redirect(await githubAuthorizeUrl(c.env, state, login.verifier))
}
