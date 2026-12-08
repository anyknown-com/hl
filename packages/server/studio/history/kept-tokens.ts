import { lcsMarks } from "./lcs-marks"
import { sharedEnds } from "./shared-ends"
import type { Token } from "./types"

const kept = (count: number) => Array<boolean>(count).fill(true)

export function keptTokens(a: Token[], b: Token[]): [boolean[], boolean[]] {
	const [head, tail] = sharedEnds(a, b)
	const [middleA, middleB] = lcsMarks(a.slice(head, a.length - tail), b.slice(head, b.length - tail))

	return [
		[...kept(head), ...middleA, ...kept(tail)],
		[...kept(head), ...middleB, ...kept(tail)],
	]
}
