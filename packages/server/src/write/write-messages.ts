import { repoAccess } from "../github"
import type { Env } from "../types"
import { commitAuthor } from "./commit-author"
import { sizeProblems } from "./size-problems"
import type { Change, SaveStep, Written } from "./types"

export async function writeMessages(
	env: Env,
	token: string,
	change: Change,
	onStep?: (step: SaveStep) => void,
): Promise<Written> {
	const problems = sizeProblems(change)

	if (problems.length > 0) return { status: "problems", problems }
	if ((await repoAccess(env, token)) !== "write") return { status: "forbidden" }

	return env.REPO_WRITER.getByName(env.REPO).write(token, await commitAuthor(token), change, onStep)
}
