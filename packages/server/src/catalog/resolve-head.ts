import { configSchema, joinPath, LOCK_FILE } from "@anyknown/hl/core"
import { SNAPSHOT_VERSION } from "../constants"
import { graphql } from "../github"
import type { Env, Head } from "../types"
import { HEAD_QUERY, PATHS_QUERY } from "./queries"
import { headSchema, pathsSchema } from "./schemas"

export async function resolveHead(env: Env, token: string): Promise<Head> {
	const [owner, name] = env.REPO.split("/")
	const ref = `refs/heads/${env.BRANCH}`
	const head = await graphql(token, HEAD_QUERY, { owner, name, ref, config: env.CONFIG_PATH }, headSchema)
	const { oid: commit, file } = head.repository.ref.target
	const config = configSchema.parse(JSON.parse(file.object.text))
	const at = (path: string) => `${commit}:${joinPath(env.CONFIG_PATH, "..", path)}`
	const variables = { owner, name, catalog: at(config.catalog), lock: at(LOCK_FILE) }
	const { catalog, lock } = (await graphql(token, PATHS_QUERY, variables, pathsSchema)).repository
	const tree = [file.oid, catalog.oid, lock?.oid ?? "none"].join("-")

	return {
		commit,
		key: `catalogs/v${SNAPSHOT_VERSION}/${tree}.json`,
		config: file.object.text,
		catalog: catalog.oid,
		lock: lock?.oid ?? null,
	}
}
