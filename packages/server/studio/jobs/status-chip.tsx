import { STATUS_LABELS } from "./constants"
import type { Job } from "./types"

export function StatusChip({ status }: { status: Job["status"] }) {
	return (
		<span class={`status-chip ${status}`}>
			<span class="dot" aria-hidden="true" />
			{STATUS_LABELS[status]}
		</span>
	)
}
