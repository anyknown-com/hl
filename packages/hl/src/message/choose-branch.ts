import { pluralCategory } from "./plural-category"
import type { ChoiceNode, MessageNode } from "./types"

export function chooseBranch(node: ChoiceNode, locale: string, value: string | number): MessageNode[] {
	const { branches, other } = node

	if (node.type === "select") return branches.get(String(value)) ?? other

	const count = Number(value)

	return branches.get(`=${count}`) ?? branches.get(pluralCategory(locale, count)) ?? other
}
