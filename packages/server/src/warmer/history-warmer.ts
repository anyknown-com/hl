import { DurableObject } from "cloudflare:workers"
import { BudgetSpent } from "../history/budget-spent"
import { HISTORY_VERSION } from "../history/constants"
import { historyHead } from "../history/history-head"
import type { Run } from "../history/run"
import { startRun } from "../history/start-run"
import type { Env } from "../types"
import { BACKFILLED_KEY, PUSHED_KEY, WALK_KEY, WARM_GAP_MS } from "./constants"
import type { Walk } from "./types"
import { warmPage } from "./warm-page"

export class HistoryWarmer extends DurableObject<Env> {
	readonly #kv = this.ctx.storage.kv

	async pushed(head: string): Promise<void> {
		this.#kv.put(PUSHED_KEY, head)
		await this.#soon()
	}

	async wake(): Promise<void> {
		if (this.#backfillDue()) await this.#soon()
	}

	async alarm(): Promise<void> {
		const run = startRun(this.env)
		const walk = await this.#walk(run)

		if (walk === undefined) return

		const next = await warmPage(run, walk).catch((error: unknown) => {
			if (error instanceof BudgetSpent) return walk

			throw error
		})

		if (next === undefined) this.#kv.delete(WALK_KEY)
		else this.#kv.put(WALK_KEY, next)

		if (next !== undefined || this.#kv.get(PUSHED_KEY) !== undefined || this.#backfillDue())
			await this.#soon()
	}

	async #walk(run: Run): Promise<Walk | undefined> {
		const pushed = this.#kv.get<string>(PUSHED_KEY)
		const current = this.#kv.get<Walk>(WALK_KEY)
		const backfill = this.#backfillDue() || current?.backfill === true

		if (pushed === undefined && (current !== undefined || !backfill)) return current

		this.#kv.delete(PUSHED_KEY)

		const start = pushed ?? (await historyHead(run)).commit
		const walk = { start, after: "", pages: 0, since: current?.since ?? Date.now(), backfill }

		this.#kv.put(BACKFILLED_KEY, HISTORY_VERSION)
		this.#kv.put(WALK_KEY, walk)

		return walk
	}

	#soon(): Promise<void> {
		return this.ctx.storage.setAlarm(Date.now() + WARM_GAP_MS)
	}

	#backfillDue(): boolean {
		return this.#kv.get(BACKFILLED_KEY) !== HISTORY_VERSION
	}
}
