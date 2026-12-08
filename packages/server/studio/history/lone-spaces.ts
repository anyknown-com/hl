import type { Token } from "./types"

export function loneSpaces(tokens: Token[], kept: boolean[]): boolean[] {
	const blank = (index: number) => tokens[index].text.trim() === ""

	return kept.map((keep, index) => {
		if (!keep || !blank(index)) return keep

		const before = kept.slice(0, index).findLastIndex((other, at) => !other || !blank(at))
		const after = kept.findIndex((other, at) => at > index && (!other || !blank(at)))

		return !(before >= 0 && !kept[before] && after >= 0 && !kept[after])
	})
}
