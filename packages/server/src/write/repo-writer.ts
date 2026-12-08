import { DurableObject } from "cloudflare:workers"
import type { Env } from "../types"
import { commitChange } from "./commit-change"
import type { Author, Change, WriteResult } from "./types"

export class RepoWriter extends DurableObject<Env> {
	#last: Promise<unknown> = Promise.resolve()

	write(token: string, author: Author, change: Change): Promise<WriteResult> {
		const run = this.#last.then(() => commitChange(this.env, token, author, change))

		this.#last = run.catch(() => undefined)

		return run
	}
}
