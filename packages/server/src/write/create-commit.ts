import { postGit } from "./post-git"
import type { Base, Built, Write } from "./types"

export async function createCommit(write: Write, base: Base, built: Built): Promise<string> {
	const tree = await postGit(write, "trees", { base_tree: base.tree, tree: built.entries })
	const { name, email } = write.author
	const signature = { name, email, date: write.builtAt }

	return postGit(write, "commits", {
		message: write.message,
		tree,
		parents: [base.commit],
		author: signature,
		committer: signature,
	})
}
