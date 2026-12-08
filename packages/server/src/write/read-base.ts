import { configSchema } from "@anyknown/hl/core"
import { HEAD_QUERY } from "../catalog/queries"
import { headSchema } from "../catalog/schemas"
import { graphql } from "../github"
import type { Env } from "../types"
import { ownedPaths } from "./owned-paths"
import { readOids } from "./read-oids"
import type { Base } from "./types"

export async function readBase(env: Env, token: string): Promise<Base> {
	const [owner, name] = env.REPO.split("/")
	const ref = `refs/heads/${env.BRANCH}`
	const head = await graphql(token, HEAD_QUERY, { owner, name, ref, config: env.CONFIG_PATH }, headSchema)
	const { oid: commit, tree, file } = head.repository.ref.target
	const config = configSchema.parse(JSON.parse(file.object.text))
	const paths = ownedPaths(config)
	const oids = await readOids(env, token, commit, paths)

	return {
		commit,
		tree: tree.oid,
		config,
		owned: new Map(paths.map((path, index) => [path, oids[index]])),
		fingerprint: JSON.stringify([file.oid, ...oids]),
	}
}
