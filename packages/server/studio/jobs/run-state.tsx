import { RunPreview } from "./run-preview"
import type { Job, RunStage } from "./types"

export function RunState({ stage, onNavigate }: { stage: RunStage; onNavigate: (job: Job) => void }) {
	const shown = stage.kind === "preview" || stage.kind === "waiting" ? stage.preview : undefined

	return (
		<div class="run-state">
			<div role="status">
				{stage.kind === "waiting" && (
					<p>{stage.preview === undefined ? "Counting the messages…" : "Starting…"}</p>
				)}
				{shown !== undefined && stage.kind !== "waiting" && <RunPreview preview={shown} />}
				{stage.kind === "choosing" && <p>Preview shows how many messages need Claude and what they cost.</p>}
			</div>
			<div role="alert">
				{stage.kind === "refused" && (
					<p class="problem">
						{stage.error}{" "}
						{stage.job !== undefined && (
							<button type="button" class="link" onClick={() => onNavigate(stage.job!)}>
								Open the running job
							</button>
						)}
					</p>
				)}
			</div>
		</div>
	)
}
