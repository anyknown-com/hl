import { clockTime } from "./clock-time"
import { jobPath } from "./job-path"
import { jobTitle } from "./job-title"
import { money } from "./money"
import { NavLink } from "./nav-link"
import { ProgressBar } from "./progress-bar"
import { requestProgress } from "./request-progress"
import { StatusChip } from "./status-chip"
import type { Job } from "./types"

export function JobRow({ job, onNavigate }: { job: Job; onNavigate: (path: string) => void }) {
	const { done, total } = requestProgress(job.counts)
	const estimated = job.status === "running" && job.cost === 0 && job.estimate !== undefined

	return (
		<tr>
			<th scope="row">
				<NavLink href={jobPath(job.id)} class="job-link" onNavigate={onNavigate}>
					{jobTitle(job)}
				</NavLink>
				<span class="kind">{job.kind === "batch" ? "Batch" : "Direct"}</span>
			</th>
			<td>
				<StatusChip status={job.status} />
			</td>
			<td>
				<span class="progress-cell">
					<ProgressBar counts={job.counts} />
					<span class="num">
						{done.toLocaleString("en")}/{total.toLocaleString("en")}
					</span>
				</span>
			</td>
			<td class="num">
				{job.translated.toLocaleString("en")} of {job.messages.toLocaleString("en")}
				{job.rejected > 0 && <span class="rejected-count">{job.rejected.toLocaleString("en")} rejected</span>}
			</td>
			<td class="num">{estimated ? `about ${money(job.estimate!)}` : money(job.cost)}</td>
			<td>
				<time dateTime={new Date(job.createdAt).toISOString()}>{clockTime(job.createdAt)}</time>
			</td>
			<td>{job.by}</td>
		</tr>
	)
}
