import { useState } from "hono/jsx/dom"
import { cancelRun } from "./cancel-run"
import type { Job } from "./types"

export function CancelButton({ job, onCanceled }: { job: Job; onCanceled: () => void }) {
	const [state, setState] = useState<{ canceling: boolean; error?: string }>({ canceling: false })

	const cancel = async () => {
		setState({ canceling: true })

		const answer = await cancelRun(job.id)

		if (answer.kind === "started") onCanceled()
		else setState({ canceling: false, error: answer.error })
	}

	return (
		<div class="cancel">
			<button type="button" disabled={state.canceling} onClick={cancel}>
				{state.canceling ? "Canceling…" : "Cancel batch"}
			</button>
			{state.error !== undefined && (
				<p class="problem" role="alert">
					{state.error}
				</p>
			)}
		</div>
	)
}
