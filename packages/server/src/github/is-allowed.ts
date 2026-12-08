import type { Env } from "../types"
import { appToken } from "./app-token"
import { githubApi } from "./github-api"

export async function isAllowed(env: Env, login: string): Promise<boolean> {
	const listed = env.ALLOWED_LOGINS.some((allowed) => allowed.toLowerCase() === login.toLowerCase())

	if (listed) return true

	const [org] = env.REPO.split("/")
	const membership = await githubApi(await appToken(env), `/orgs/${org}/members/${login}`)

	if (membership.status === 204) return true
	if (membership.status === 404) return false

	throw new Error(`GitHub membership of ${login}: HTTP ${membership.status}`)
}
