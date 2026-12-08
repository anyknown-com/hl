import { sameToken } from "./same-token"
import type { Token } from "./types"

export function sharedEnds(a: Token[], b: Token[]): [number, number] {
	const shortest = Math.min(a.length, b.length)
	let head = 0
	let tail = 0

	while (head < shortest && sameToken(a[head], b[head])) head++
	while (tail < shortest - head && sameToken(a[a.length - 1 - tail], b[b.length - 1 - tail])) tail++

	return [head, tail]
}
