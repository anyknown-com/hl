import { DurableObject } from "cloudflare:workers"
import { cancelJob, JobStore, nextRunAt, previewJob, runJobs, SaveJob, startJob } from "../jobs"
import type { CancelResult, Job, JobEvent, JobRequest, Jobs, PreviewResult, StartResult } from "../jobs"
import { publishTarget } from "../publish"
import type { Env } from "../types"
import { builtAt } from "./built-at"
import { commitChange } from "./commit-change"
import { commitMessage } from "./commit-message"
import type { Author, Change, SaveStep, Written } from "./types"
import { UserQuota } from "./user-quota"

export class RepoWriter extends DurableObject<Env> {
	#last: Promise<unknown> = Promise.resolve()
	readonly #store = new JobStore(this.ctx.storage.kv)

	write(token: string, author: Author, change: Change, onStep?: (step: SaveStep) => void): Promise<Written> {
		return this.#inTurn(() => this.#write(token, author, change, onStep))
	}

	publish(token: string): ReturnType<typeof publishTarget> {
		return this.#inTurn(() => publishTarget(this.env, token))
	}

	jobs(): Job[] {
		return this.#store.list()
	}

	job(id: string): { job: Job; events: JobEvent[] } | undefined {
		const job = this.#store.job(id)

		return job === undefined ? undefined : { job, events: this.#store.events(id) }
	}

	previewJob(author: Author, request: JobRequest): Promise<PreviewResult> {
		return previewJob(this.#jobs, author, request)
	}

	async startJob(author: Author, request: JobRequest): Promise<StartResult> {
		const started = await this.#inTurn(() => startJob(this.#jobs, author, request))

		await this.#schedule()

		return started
	}

	async cancelJob(id: string, by: Author, admin: boolean): Promise<CancelResult> {
		const canceled = await this.#inTurn(() => cancelJob(this.#jobs, id, by, admin))

		await this.#schedule()

		return canceled
	}

	async alarm(): Promise<void> {
		await runJobs(this.#jobs)
		await this.#schedule()
	}

	get #jobs(): Jobs {
		return {
			env: this.env,
			kv: this.ctx.storage.kv,
			store: this.#store,
			inTurn: (task) => this.#inTurn(task),
		}
	}

	async #schedule(): Promise<void> {
		const next = nextRunAt(this.#store)

		if (next === undefined) await this.ctx.storage.deleteAlarm()
		else await this.ctx.storage.setAlarm(next)
	}

	#inTurn<T>(task: () => Promise<T>): Promise<T> {
		const run = this.#last.then(task)

		this.#last = run.catch(() => undefined)

		return run
	}

	async #write(
		token: string,
		author: Author,
		change: Change,
		onStep?: (step: SaveStep) => void,
	): Promise<Written> {
		const quota = new UserQuota(this.ctx.storage.kv, author.id)
		const job = new SaveJob(this.#store, author.login)
		const step = (next: SaveStep) => void Promise.resolve(onStep?.(next)).catch(() => undefined)
		const limited = quota.startWrite()

		if (limited !== undefined) return limited

		const message = commitMessage(change)

		const write = {
			env: this.env,
			token,
			author,
			builtAt: builtAt(),
			message,
			change,
			quota,
			job,
			onStep: step,
		}

		const result = await commitChange(write).catch((error: unknown) => {
			job.failed(error)
			throw error
		})

		job.finished(result)

		return { ...result, job: job.link }
	}
}
