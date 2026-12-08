import { JobRow } from "./job-row"
import type { Job } from "./types"

export function JobTable({ jobs, onNavigate }: { jobs: Job[]; onNavigate: (path: string) => void }) {
	return (
		<div class="jobs-scroll">
			<table class="jobs">
				<thead>
					<tr>
						<th scope="col">Job</th>
						<th scope="col">Status</th>
						<th scope="col">Requests</th>
						<th scope="col" class="num">
							Messages
						</th>
						<th scope="col" class="num">
							Cost
						</th>
						<th scope="col">Started</th>
						<th scope="col">By</th>
					</tr>
				</thead>
				<tbody>
					{jobs.map((job) => (
						<JobRow key={job.id} job={job} onNavigate={onNavigate} />
					))}
				</tbody>
			</table>
		</div>
	)
}
