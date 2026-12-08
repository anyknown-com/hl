import { readLines } from "./read-lines"
import { stepSchema } from "./schemas"
import type { SaveStep, StepsDone } from "./types"

export async function readSteps(body: ReadableStream<Uint8Array>, onStep: (step: SaveStep) => void) {
	let done: StepsDone | undefined

	await readLines(body.getReader(), (line) => {
		const step = stepSchema.parse(JSON.parse(line))

		if (step.step === "done") done = step
		else onStep(step)
	})

	return done
}
