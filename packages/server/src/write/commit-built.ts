import { land } from "./land"
import { readBase } from "./read-base"
import { readProject } from "./read-project"
import type { Base, BuildOn, Write, WriteResult } from "./types"

export async function commitBuilt(write: Write, build: BuildOn): Promise<WriteResult> {
	const { env, token } = write
	const buildOn = async (base: Base) => build(base, await readProject(env, token, base))
	const base = await readBase(env, token)
	const first = await land(write, base, await buildOn(base))

	if (first.status !== "moved") return first

	const next = await readBase(env, token)

	if (next.commit === base.commit) throw new Error(`GitHub refused to move ${env.BRANCH} to the new commit`)

	const built = next.fingerprint === base.fingerprint ? first.built : await buildOn(next)
	const second = await land(write, next, built)

	return second.status === "moved" ? { status: "conflict" } : second
}
