import type { Published } from "@anyknown/hl/core"
import { buildSchema, joinPath, publishBuild } from "@anyknown/hl/core"
import { readBlobs } from "../catalog/read-blobs"
import { repoAccess } from "../github"
import type { Env } from "../types"
import { listFiles } from "../write/list-files"
import { readBase } from "../write/read-base"
import { r2Store } from "./r2-store"

export async function publishTarget(
	env: Env,
	token: string,
): Promise<(Published & { commit: string }) | { status: "forbidden" }> {
	if ((await repoAccess(env, token)) !== "write") return { status: "forbidden" }

	const base = await readBase(env, token)
	const target = base.config.targets[env.PUBLISH_TARGET]

	if (target === undefined) throw new Error(`${env.CONFIG_PATH} has no target "${env.PUBLISH_TARGET}"`)

	const out = joinPath(target.out)
	const blobs = new Map((await listFiles(env, token, base, out)).map(({ path, sha }) => [path, sha]))

	const oid = (key: string) => {
		const path = joinPath(out, key)
		const sha = blobs.get(path)

		if (sha === undefined) throw new Error(`${path} is not committed at ${base.commit}`)

		return sha
	}

	const read = (keys: string[]) => readBlobs(env, token, keys.map(oid))

	const [build] = await read(["build.json"])
	const store = r2Store(env.PUBLIC_BUCKET, `${base.config.project}/${env.PUBLISH_TARGET}/`)
	const published = await publishBuild(store, buildSchema.parse(JSON.parse(build)), read)

	return { ...published, commit: base.commit }
}
