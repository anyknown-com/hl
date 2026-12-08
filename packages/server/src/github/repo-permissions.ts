import type { z } from "zod"
import type { Env } from "../types"
import { githubApi } from "./github-api"
import { readJson } from "./read-json"
import { repoSchema } from "./schemas"

export async function repoPermissions(
	env: Env,
	userToken: string,
): Promise<z.output<typeof repoSchema>["permissions"] | undefined> {
	const response = await githubApi(userToken, `/repos/${env.REPO}`)

	if (response.status === 404) return undefined

	return (await readJson(response, repoSchema)).permissions
}
