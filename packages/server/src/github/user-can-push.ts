import type { Env } from "../types"
import { githubApi } from "./github-api"
import { readJson } from "./read-json"
import { permissionSchema, userSchema } from "./schemas"

const PUSH = new Set(["admin", "write"])

export async function userCanPush(env: Env, appToken: string, id: number): Promise<boolean> {
	const user = await githubApi(appToken, `/user/${id}`)

	if (user.status === 404) return false

	const { login } = await readJson(user, userSchema)
	const found = await githubApi(appToken, `/repos/${env.REPO}/collaborators/${login}/permission`)

	if (found.status === 404) return false

	const { permission, user: holder } = await readJson(found, permissionSchema)

	return holder.id === id && PUSH.has(permission)
}
