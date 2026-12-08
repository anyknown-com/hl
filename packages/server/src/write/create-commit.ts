import { commitMessage } from "./commit-message"
import { postGit } from "./post-git"
import type { Base, Built, Write } from "./types"

export async function createCommit(write: Write, base: Base, built: Built): Promise<string> {
	const tree = await postGit(write, "trees", { base_tree: base.tree, tree: built.entries })
	const signature = { ...write.author, date: write.builtAt }

	return postGit(write, "commits", {
		message: commitMessage(write.change),
		tree,
		parents: [base.commit],
		author: signature,
		committer: signature,
	})
}
