import { ANSWERS } from "./constants.ts"
import type { World } from "./types.ts"

export async function fakeAsk(world: World, question: string, fallback = ""): Promise<string> {
	const answer = ANSWERS.find(([start]) => question.startsWith(start))

	if (!answer) throw new Error(`Unexpected question: ${question}`)

	world.asked.push(question)
	world.installed ||= question.startsWith("Press Enter")

	return answer[1] || fallback
}
