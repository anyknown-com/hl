import { appToken } from "../github"
import type { Env } from "../types"
import { computeChanges } from "./compute-changes"
import { recordKey } from "./record-key"
import { toRecorded } from "./to-recorded"
import type { Listed, Recorded } from "./types"

export async function recordCommits(env: Env, catalog: string, commits: Listed[]): Promise<Recorded[]> {
	const read = async ({ sha }: Listed) =>
		(await env.STUDIO_BUCKET.get(recordKey(env, catalog, sha)))?.json<Recorded>()

	const cached = await Promise.all(commits.map(read))
	const missing = commits.filter((_, index) => cached[index] === undefined)
	const changes = missing.length === 0 ? [] : await computeChanges(env, await appToken(env), missing)
	const computed = new Map(missing.map((commit, index) => [commit.sha, toRecorded(commit, changes[index])]))

	await Promise.all(
		[...computed.values()].map((record) =>
			env.STUDIO_BUCKET.put(recordKey(env, catalog, record.sha), JSON.stringify(record)),
		),
	)

	return commits.map((commit, index) => cached[index] ?? computed.get(commit.sha)!)
}
