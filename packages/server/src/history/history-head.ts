import { pointerKey } from "../catalog/pointer-key"
import { resolveHead } from "../catalog/resolve-head"
import { HEAD_MAX_AGE_MS } from "../constants"
import type { Head, Pointer } from "../types"
import { HEAD_CALLS } from "./constants"
import { readObject } from "./read-object"
import type { Run } from "./run"

export async function historyHead(run: Run): Promise<Head> {
	const pointer = await readObject<Pointer>(run, pointerKey(run.env))

	if (pointer !== undefined && Date.now() - pointer.checkedAt <= HEAD_MAX_AGE_MS) return pointer.head

	const token = await run.token()

	run.budget.spend(HEAD_CALLS)

	return resolveHead(run.env, token)
}
