import { DurableObject } from "cloudflare:workers"
import { publishTarget } from "../publish"
import type { Env } from "../types"
import { commitChange } from "./commit-change"
import type { Author, Change, WriteResult } from "./types"
import { UserQuota } from "./user-quota"

export class RepoWriter extends DurableObject<Env> {
	#last: Promise<unknown> = Promise.resolve()

	write(token: string, author: Author, change: Change): Promise<WriteResult> {
		return this.#inTurn(() => this.#write(token, author, change))
	}

	publish(token: string): ReturnType<typeof publishTarget> {
		return this.#inTurn(() => publishTarget(this.env, token))
	}

	#inTurn<T>(task: () => Promise<T>): Promise<T> {
		const run = this.#last.then(task)

		this.#last = run.catch(() => undefined)

		return run
	}

	async #write(token: string, author: Author, change: Change): Promise<WriteResult> {
		const quota = new UserQuota(this.ctx.storage.kv, author.email)

		return quota.startWrite() ?? commitChange(this.env, token, author, change, quota)
	}
}
