import type { Context } from "hono"
import { setCookie } from "hono/cookie"
import { CALLBACK_PATH, GITHUB_OAUTH, LOGIN_COOKIE, LOGIN_PREFIX, LOGIN_TTL_SECONDS } from "../constants"
import type { AppEnv, LoginFlow, LoginState } from "../types"
import { codeChallenge } from "./code-challenge"

export async function beginLogin(c: Context<AppEnv>, flow: LoginFlow): Promise<Response> {
	const state = crypto.randomUUID()
	const login: LoginState = { ...flow, verifier: `${crypto.randomUUID()}${crypto.randomUUID()}` }

	const url = new URL(`${GITHUB_OAUTH}/authorize`)

	url.search = new URLSearchParams({
		client_id: c.env.GITHUB_CLIENT_ID,
		redirect_uri: `${c.env.ORIGIN}${CALLBACK_PATH}`,
		state,
		scope: "offline_access",
		code_challenge: await codeChallenge(login.verifier),
		code_challenge_method: "S256",
	}).toString()

	await c.env.OAUTH_KV.put(`${LOGIN_PREFIX}${state}`, JSON.stringify(login), {
		expirationTtl: LOGIN_TTL_SECONDS,
	})
	setCookie(c, LOGIN_COOKIE, state, {
		prefix: "host",
		httpOnly: true,
		sameSite: "Lax",
		maxAge: LOGIN_TTL_SECONDS,
	})

	return c.redirect(url.toString())
}
