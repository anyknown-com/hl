import { graphql } from "../github"
import type { Env } from "../types"
import { oidsQuery } from "./oids-query"
import { repoPath } from "./repo-path"
import { oidsSchema } from "./schemas"

export async function readOids(
	env: Env,
	token: string,
	commit: string,
	paths: string[],
): Promise<(string | undefined)[]> {
	const [owner, name] = env.REPO.split("/")
	const expressions = paths.map((path, index) => [`p${index}`, `${commit}:${repoPath(env, path)}`])
	const variables = { owner, name, ...Object.fromEntries(expressions) }
	const { repository } = await graphql(token, oidsQuery(paths.length), variables, oidsSchema)

	return paths.map((_, index) => repository[`p${index}`]?.oid)
}
