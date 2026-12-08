import type { Env, Grant } from "../types"
import { githubApi } from "./github-api"
import { isAllowed } from "./is-allowed"
import { readJson } from "./read-json"
import { repoAccess } from "./repo-access"
import { userSchema } from "./schemas"

export async function checkAccess(env: Env, userToken: string, knownId?: number): Promise<Grant | undefined> {
	const user = await githubApi(userToken, "/user")

	if (user.status === 401) return undefined

	const { id, login } = await readJson(user, userSchema)

	if (knownId !== undefined && id !== knownId) return undefined
	if (!(await isAllowed(env, login))) return undefined

	const access = await repoAccess(env, userToken)

	return access === undefined ? undefined : { id, login, access }
}
