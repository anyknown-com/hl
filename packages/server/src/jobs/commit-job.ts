import type { Applied } from "@anyknown/hl/core"
import { appToken, userCanPush } from "../github"
import { builtAt } from "../write/built-at"
import { commitBuilt } from "../write/commit-built"
import type { Write } from "../write/types"
import { appliedBuild } from "./applied-build"
import { endJob } from "./end-job"
import { slotResult } from "./slot-result"
import { translateMessage } from "./translate-message"
import type { JobEntry, Jobs, Run } from "./types"
import { writtenEnd } from "./written-end"

const NONE_PASSED = "No translation passed the check, so there is nothing to commit."

export async function commitJob(jobs: Jobs, id: string, run: Run): Promise<void> {
	const { env, store } = jobs
	const job = store.job(id)!
	const results = store.slots(id).map((slot) => ({ ...slotResult(slot), failed: new Map() }))
	let applied: Applied | undefined

	if (job.translated === 0) {
		endJob(store, id, { status: "failed", error: NONE_PASSED }, { type: "error", error: NONE_PASSED })

		return
	}

	const token = await appToken(env)

	if (!(await userCanPush(env, token, run.author.id))) {
		const error = `${run.author.login} can no longer push to ${env.REPO}, so nothing was committed.`

		endJob(store, id, { status: "failed", error }, { type: "error", error })

		return
	}

	const write: Write = { env, token, author: run.author, builtAt: builtAt(), message: translateMessage(job) }

	const build: Parameters<typeof commitBuilt>[1] = (base, project) =>
		appliedBuild(write, base, project, results, (last) => (applied = last))

	const result = await jobs.inTurn(() => commitBuilt(write, build))

	if (result.status === "conflict") throw new Error(`${env.BRANCH} moved twice while committing.`)

	const skipped = (applied?.skipped ?? []).map((skip): JobEntry => ({ type: "skipped", ...skip }))
	const [change, entry] = writtenEnd(result)
	const unchanged = result.status === "committed" && change.translated === 0

	store.log(id, ...skipped)

	if (unchanged) endJob(store, id, { status: "done", translated: 0 }, { type: "unchanged" })
	else endJob(store, id, change, entry)
}
