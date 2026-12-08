import { MAX_DIFF_CELLS } from "./constants"
import { sameToken } from "./same-token"
import type { Token } from "./types"

const weight = ({ text }: Token) => (text.trim() === "" ? 1 : 2)

export function lcsMarks(a: Token[], b: Token[]): [boolean[], boolean[]] {
	const keptA = a.map(() => false)
	const keptB = b.map(() => false)

	if (a.length * b.length > MAX_DIFF_CELLS) return [keptA, keptB]

	const width = b.length + 1
	const table = new Uint32Array((a.length + 1) * width)

	for (let i = a.length - 1; i >= 0; i--) {
		for (let j = b.length - 1; j >= 0; j--) {
			const down = table[(i + 1) * width + j]
			const right = table[i * width + j + 1]

			table[i * width + j] = sameToken(a[i], b[j])
				? table[(i + 1) * width + j + 1] + weight(a[i])
				: Math.max(down, right)
		}
	}

	for (let i = 0, j = 0; i < a.length && j < b.length;) {
		if (sameToken(a[i], b[j])) {
			keptA[i++] = true
			keptB[j++] = true
		} else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) i++
		else j++
	}

	return [keptA, keptB]
}
