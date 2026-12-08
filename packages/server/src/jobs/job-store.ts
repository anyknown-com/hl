import { JOB_LIMIT, JOB_PREFIX, LOG_PREFIX, RUN_PREFIX, SLOT_PREFIX } from "./constants"
import type { Job, JobEntry, JobEvent, Run, Slot } from "./types"

const values = <T>(entries: Iterable<[string, T]>) => [...entries].map(([, value]) => value)

export class JobStore {
	readonly #kv: SyncKvStorage

	constructor(kv: SyncKvStorage) {
		this.#kv = kv
	}

	list(): Job[] {
		return values(this.#kv.list<Job>({ prefix: JOB_PREFIX, reverse: true }))
	}

	job(id: string): Job | undefined {
		return this.#kv.get<Job>(`${JOB_PREFIX}${id}`)
	}

	events(id: string): JobEvent[] {
		return this.#kv.get<JobEvent[]>(`${LOG_PREFIX}${id}`) ?? []
	}

	create(job: Job, ...entries: JobEntry[]): void {
		this.#kv.put(`${JOB_PREFIX}${job.id}`, job)
		this.log(job.id, ...entries)
		this.#prune()
	}

	update(id: string, change: (job: Job) => Partial<Job>): Job {
		const job = this.job(id)!
		const updated = { ...job, ...change(job), updatedAt: Date.now() }

		this.#kv.put(`${JOB_PREFIX}${id}`, updated)

		return updated
	}

	log(id: string, ...entries: JobEntry[]): void {
		if (entries.length === 0) return

		const at = Date.now()

		this.#kv.put(`${LOG_PREFIX}${id}`, [...this.events(id), ...entries.map((entry) => ({ ...entry, at }))])
	}

	runs(): [string, Run][] {
		return [...this.#kv.list<Run>({ prefix: RUN_PREFIX })].map(([key, run]) => [
			key.slice(RUN_PREFIX.length),
			run,
		])
	}

	run(id: string): Run | undefined {
		return this.#kv.get<Run>(`${RUN_PREFIX}${id}`)
	}

	saveRun(id: string, run: Run): void {
		this.#kv.put(`${RUN_PREFIX}${id}`, run)
	}

	slots(id: string): Slot[] {
		return values(this.#kv.list<Slot>({ prefix: `${SLOT_PREFIX}${id}:` }))
	}

	saveSlot(id: string, index: number, slot: Slot): void {
		this.#kv.put(`${SLOT_PREFIX}${id}:${String(index).padStart(6, "0")}`, slot)
	}

	endRun(id: string): void {
		this.#kv.delete(`${RUN_PREFIX}${id}`)

		for (const [key] of this.#kv.list({ prefix: `${SLOT_PREFIX}${id}:` })) this.#kv.delete(key)
	}

	#prune(): void {
		const old = this.list()
			.slice(JOB_LIMIT)
			.filter(({ status }) => status !== "running")

		for (const { id } of old) {
			this.#kv.delete(`${JOB_PREFIX}${id}`)
			this.#kv.delete(`${LOG_PREFIX}${id}`)
		}
	}
}
