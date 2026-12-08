import { graphql } from "../github"
import { PARALLEL_READS, TREE_BATCH } from "./constants"
import { chunks } from "./chunks"
import { inChunks } from "./in-chunks"
import { treesSchema } from "./schemas"
import { treesQuery } from "./trees-query"
import type { Run } from "./run"
import type { TreeEntry } from "./types"

export async function readTrees(
	run: Run,
	oids: (string | null)[],
): Promise<(oid: string | null) => Map<string, TreeEntry>> {
	const [owner, name] = run.env.REPO.split("/")
	const trees = [...new Set(oids)].filter((oid) => oid !== null)

	const batches = chunks(trees, TREE_BATCH)

	const token = await run.token()

	run.budget.spend(batches.length)

	const read = async (batch: string[]) => {
		const variables = { owner, name, ...Object.fromEntries(batch.map((oid, index) => [`t${index}`, oid])) }
		const { repository } = await graphql(token, treesQuery(batch.length), variables, treesSchema)

		return batch.map((oid, index) => [oid, repository[`t${index}`].entries] as const)
	}

	const listed = new Map((await inChunks(batches, PARALLEL_READS, read)).flat())

	return (oid) => new Map((oid === null ? [] : listed.get(oid)!).map((entry) => [entry.name, entry]))
}
