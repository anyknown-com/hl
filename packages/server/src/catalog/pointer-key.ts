import { HEAD_OBJECT } from "../constants"
import type { Env } from "../types"

export function pointerKey(env: Env): string {
	return `${HEAD_OBJECT}/${env.REPO}/${env.BRANCH}.json`
}
