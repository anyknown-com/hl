import type { Env } from "../types"
import { BATCH_THRESHOLD } from "./constants"

export function batchThreshold(env: Env): number {
	return env.BATCH_THRESHOLD === undefined ? BATCH_THRESHOLD : Number(env.BATCH_THRESHOLD)
}
