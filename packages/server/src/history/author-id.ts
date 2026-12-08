import { githubApi, readJson } from "../github"
import { userSchema } from "./schemas"

export async function authorId(token: string, login: string): Promise<string | undefined> {
	const response = await githubApi(token, `/users/${encodeURIComponent(login)}`)

	if (response.status === 404) return undefined

	return (await readJson(response, userSchema)).node_id
}
