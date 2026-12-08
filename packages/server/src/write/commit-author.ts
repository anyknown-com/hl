import { githubApi, readJson } from "../github"
import { authorSchema } from "./schemas"
import type { Author } from "./types"

export async function commitAuthor(token: string): Promise<Author> {
	const { id, login, name } = await readJson(await githubApi(token, "/user"), authorSchema)

	return { id, login, name: name ?? login, email: `${id}+${login}@users.noreply.github.com` }
}
