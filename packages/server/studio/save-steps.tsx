import { SAVE_STEPS, STEP_LABELS } from "./constants"
import { Elapsed } from "./elapsed"
import { plural } from "./plural"
import type { SaveProgress } from "./types"

const TRANSLATING = SAVE_STEPS.indexOf("translating")

export function SaveSteps({ progress, translates }: { progress: SaveProgress; translates: boolean }) {
	const at = SAVE_STEPS.indexOf(progress.step)

	const label = (step: SaveProgress["step"]) => {
		if (step !== "translating") return STEP_LABELS[step]
		if (!translates) return "Translation is off"
		if (progress.locales !== undefined) return `Translating into ${plural(progress.locales, "language")}`

		return at > TRANSLATING ? "No translation needed" : STEP_LABELS.translating
	}

	const state = (index: number) => (index < at ? "done" : index === at ? "current" : "waiting")

	return (
		<div class="save-steps">
			<ol>
				{SAVE_STEPS.map((step, index) => (
					<li key={step} class={state(index)} aria-current={index === at ? "step" : undefined}>
						<span class="mark" aria-hidden="true" />
						{label(step)}
					</li>
				))}
			</ol>
			<span aria-hidden="true">
				<Elapsed since={progress.startedAt} />
			</span>
		</div>
	)
}
