import { repoAccess } from "../github"
import type { Env } from "../types"
import { commitAuthor } from "./commit-author"
import type { Change, WriteResult } from "./types"

export async function writeMessages(env: Env, token: string, change: Change): Promise<WriteResult> {
	if ((await repoAccess(env, token)) !== "write") return { status: "forbidden" }

	return env.REPO_WRITER.getByName(env.REPO).write(token, await commitAuthor(token), change)
}
