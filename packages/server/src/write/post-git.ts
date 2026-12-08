import { githubApi, readJson } from "../github"
import { shaSchema } from "./schemas"
import type { Write } from "./types"

export async function postGit({ env, token }: Write, path: string, body: object): Promise<string> {
	const response = await githubApi(token, `/repos/${env.REPO}/git/${path}`, {
		method: "POST",
		body: JSON.stringify(body),
	})

	return (await readJson(response, shaSchema)).sha
}
