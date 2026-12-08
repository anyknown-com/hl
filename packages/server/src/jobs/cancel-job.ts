import type { Author } from "../write/types"
import { anthropic } from "./anthropic"
import { endJob } from "./end-job"
import { errorMessage } from "./error-message"
import type { CancelResult, Jobs } from "./types"

const NOT_PROCESSING = "Only a batch that is still processing can be canceled."

const NOT_YOURS = "Only the person who started this run, or an admin of the repo, can cancel it."

export async function cancelJob(
	{ env, store }: Jobs,
	id: string,
	by: Author,
	admin: boolean,
): Promise<CancelResult> {
	const run = store.run(id)

	if (store.job(id) === undefined) return { status: "missing" }
	if (run?.phase !== "poll") return { status: "invalid", error: NOT_PROCESSING }
	if (run.author.id !== by.id && !admin) return { status: "forbidden", error: NOT_YOURS }

	store.endRun(id)

	const failed = await anthropic(env)
		.beta.messages.batches.cancel(run.batchId!)
		.then(() => [])
		.catch((error: unknown) => [{ type: "error", error: errorMessage(error) } as const])

	return {
		status: "canceled",
		job: endJob(store, id, { status: "canceled" }, ...failed, { type: "canceled", by: by.login }),
	}
}
