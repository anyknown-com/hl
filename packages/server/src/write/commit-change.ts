import type { Env } from "../types"
import { buildChange } from "./build-change"
import { land } from "./land"
import { readBase } from "./read-base"
import { readProject } from "./read-project"
import type { Author, Base, Change, Write, WriteResult } from "./types"
import type { UserQuota } from "./user-quota"

export async function commitChange(
	env: Env,
	token: string,
	author: Author,
	change: Change,
	quota: UserQuota,
): Promise<WriteResult> {
	const builtAt = `${new Date().toISOString().slice(0, 19)}Z`
	const write: Write = { env, token, author, change, builtAt, quota }
	const buildOn = async (base: Base) => buildChange(write, base, await readProject(env, token, base))
	const base = await readBase(env, token)
	const built = await buildOn(base)
	const first = await land(write, base, built)

	if (first.status !== "moved") return first

	const next = await readBase(env, token)

	if (next.commit === base.commit) throw new Error(`GitHub refused to move ${env.BRANCH} to the new commit`)

	const second = await land(write, next, next.fingerprint === base.fingerprint ? built : await buildOn(next))

	return second.status === "moved" ? { status: "conflict" } : second
}
