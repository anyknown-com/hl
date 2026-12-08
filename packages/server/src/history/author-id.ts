import { githubApi, readJson } from "../github"
import { userSchema } from "./schemas"
import type { Run } from "./run"

export async function authorId(run: Run, login: string): Promise<string | undefined> {
	const token = await run.token()

	run.budget.spend()

	const response = await githubApi(token, `/users/${encodeURIComponent(login)}`)

	if (response.status === 404) return undefined

	return (await readJson(response, userSchema)).node_id
}
