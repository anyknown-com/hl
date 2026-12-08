import { plural } from "../plural"
import { COUNT_LABELS } from "./constants"
import { ProgressBar } from "./progress-bar"
import { requestProgress } from "./request-progress"
import type { Counts } from "./types"

export function BatchProgress({ counts }: { counts: Counts }) {
	const { done, total } = requestProgress(counts)
	const names = (Object.keys(COUNT_LABELS) as (keyof Counts)[]).filter((name) => counts[name] > 0)

	return (
		<section class="batch-progress" aria-labelledby="progress-heading">
			<h3 id="progress-heading" class="sr">
				Progress
			</h3>
			<ProgressBar counts={counts} />
			<div class="legend">
				<ul>
					{names.map((name) => (
						<li key={name} class={name}>
							<span class="swatch" aria-hidden="true" />
							{counts[name].toLocaleString("en")} {COUNT_LABELS[name]}
						</li>
					))}
				</ul>
				<p>
					{done.toLocaleString("en")} of {plural(total, "request")} ended
				</p>
			</div>
		</section>
	)
}
