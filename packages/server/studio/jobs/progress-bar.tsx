import type { Counts } from "./types"

const ORDER: (keyof Counts)[] = ["succeeded", "errored", "canceled", "expired", "processing"]

export function ProgressBar({ counts }: { counts: Counts }) {
	const total = ORDER.reduce((sum, name) => sum + counts[name], 0)

	return (
		<span class="progress-bar" aria-hidden="true">
			{ORDER.filter((name) => counts[name] > 0).map((name) => (
				<span
					key={name}
					class={`segment ${name}`}
					style={{ width: `${(counts[name] / Math.max(total, 1)) * 100}%` }}
				/>
			))}
		</span>
	)
}
