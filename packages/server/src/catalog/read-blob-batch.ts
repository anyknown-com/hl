import { graphql } from "../github"
import type { Env } from "../types"
import { blobsQuery } from "./blobs-query"
import { rawBlob } from "./raw-blob"
import { blobsSchema } from "./schemas"

export async function readBlobBatch(env: Env, token: string, oids: string[]): Promise<string[]> {
	const [owner, name] = env.REPO.split("/")
	const variables = { owner, name, ...Object.fromEntries(oids.map((oid, index) => [`b${index}`, oid])) }
	const { repository } = await graphql(token, blobsQuery(oids.length), variables, blobsSchema)

	return Promise.all(
		oids.map((oid, index) => {
			const blob = repository[`b${index}`]

			return blob.isTruncated ? rawBlob(env, token, oid) : blob.text
		}),
	)
}
