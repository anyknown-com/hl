import { diffRuns } from "./diff-runs"
import { diffTokens } from "./diff-tokens"
import { keptTokens } from "./kept-tokens"
import { loneSpaces } from "./lone-spaces"
import type { Run, Side } from "./types"

export function messageDiff(before: string, after: string): Record<Side, Run[]> {
	const [old, now] = [diffTokens(before), diffTokens(after)]
	const [keptOld, keptNow] = keptTokens(old, now)

	return { before: diffRuns(old, loneSpaces(old, keptOld)), after: diffRuns(now, loneSpaces(now, keptNow)) }
}
