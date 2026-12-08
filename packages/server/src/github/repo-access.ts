import type { Access, Env } from "../types"
import { githubApi } from "./github-api"
import { readJson } from "./read-json"
import { repoSchema } from "./schemas"

export async function repoAccess(env: Env, userToken: string): Promise<Access | undefined> {
	const response = await githubApi(userToken, `/repos/${env.REPO}`)

	if (response.status === 404) return undefined

	const { permissions } = await readJson(response, repoSchema)

	if (permissions.push) return "write"

	return permissions.pull ? "read" : undefined
}
