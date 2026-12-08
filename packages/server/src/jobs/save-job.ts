import type { Answer, Batch } from "@anyknown/hl/core"
import { checkTranslation, NO_USAGE, sumUsage } from "@anyknown/hl/core"
import type { JobLink, Recorder, Translated, WriteResult } from "../write/types"
import { addUsage } from "./add-usage"
import { NO_COUNTS } from "./constants"
import { endJob } from "./end-job"
import { errorMessage } from "./error-message"
import { jobId } from "./job-id"
import type { JobStore } from "./job-store"
import { messageCount } from "./message-count"
import { rejectedEntries } from "./rejected-entries"
import type { Job } from "./types"
import { writtenEnd } from "./written-end"

const isRetry = (batches: Batch[]) =>
	batches.some(({ messages }) => messages.some(({ rejected }) => rejected))

export class SaveJob implements Recorder {
	readonly #store: JobStore
	readonly #by: string
	#id: string | undefined

	constructor(store: JobStore, by: string) {
		this.#store = store
		this.#by = by
	}

	get link(): JobLink | undefined {
		const job = this.#id === undefined ? undefined : this.#store.job(this.#id)

		return job === undefined ? undefined : { id: job.id, cost: job.cost }
	}

	start(translated: Translated): string {
		if (this.#id !== undefined) return this.#id

		const id = jobId()
		const now = Date.now()
		const locales = Object.keys(translated)
		const messages = Object.values(translated).reduce((sum, count) => sum + count, 0)

		const job: Job = {
			id,
			kind: "direct",
			origin: "save",
			by: this.#by,
			createdAt: now,
			updatedAt: now,
			status: "running",
			locales,
			namespaces: [],
			messages,
			translated: 0,
			rejected: 0,
			requests: 0,
			counts: NO_COUNTS,
			usage: NO_USAGE,
			cost: 0,
		}

		this.#store.create(job, { type: "started", messages, locales })
		this.#id = id

		return id
	}

	answered(batches: Batch[], answers: Answer[]): void {
		const id = this.#id!
		const round = isRetry(batches) ? 2 : 1
		const results = batches.map((batch, index) => checkTranslation(batch, answers[index].translation))
		const succeeded = answers.filter(({ translation }) => translation !== null).length
		const counts = { ...NO_COUNTS, succeeded, errored: answers.length - succeeded }
		const rejected = results.reduce((sum, { failed }) => sum + failed.size, 0)

		const retry = {
			type: "retry",
			kind: "direct",
			requests: batches.length,
			messages: messageCount(batches),
		} as const

		this.#store.update(id, (job) => ({
			...addUsage(job, sumUsage(answers.map(({ usage }) => usage)), "direct"),
			requests: job.requests + batches.length,
			rejected,
			counts,
		}))
		this.#store.log(
			id,
			...(round === 2 ? [retry] : []),
			{ type: "status", status: "ended", counts },
			...rejectedEntries(results, round),
		)
	}

	finished(result: WriteResult): void {
		if (this.#id !== undefined) endJob(this.#store, this.#id, ...writtenEnd(result))
	}

	failed(error: unknown): void {
		const message = errorMessage(error)

		if (this.#id !== undefined)
			endJob(this.#store, this.#id, { status: "failed", error: message }, { type: "error", error: message })
	}
}
