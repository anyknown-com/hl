import { blobsQuery } from "../catalog/blobs-query"
import { rawBlob } from "../catalog/raw-blob"
import { blobsSchema } from "../catalog/schemas"
import { graphql } from "../github"
import type { Run } from "./run"

export async function fetchBlobs(run: Run, token: string, oids: string[]): Promise<string[]> {
	const [owner, name] = run.env.REPO.split("/")
	const variables = { owner, name, ...Object.fromEntries(oids.map((oid, index) => [`b${index}`, oid])) }
	const { repository } = await graphql(token, blobsQuery(oids.length), variables, blobsSchema)
	const truncated = oids.filter((_, index) => repository[`b${index}`].isTruncated)

	run.budget.spend(truncated.length)

	return Promise.all(
		oids.map((oid, index) => {
			const blob = repository[`b${index}`]

			return blob.isTruncated ? rawBlob(run.env, token, oid) : blob.text
		}),
	)
}
