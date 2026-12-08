import { repoAccess } from "../github"
import type { Env } from "../types"
import { commitAuthor } from "../write/commit-author"
import type { Author } from "../write/types"

export async function jobAuthor(env: Env, token: string): Promise<Author | undefined> {
	return (await repoAccess(env, token)) === "write" ? commitAuthor(token) : undefined
}
