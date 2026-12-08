import { useMemo, useState } from "hono/jsx/dom"
import { intervalRef } from "../interval-ref"
import { BatchProgress } from "./batch-progress"
import { CancelButton } from "./cancel-button"
import { JOBS_PATH, POLL_MS } from "./constants"
import { JobFacts } from "./job-facts"
import { JobTimeline } from "./job-timeline"
import { jobTitle } from "./job-title"
import { LeftOut } from "./left-out"
import { LiveNote } from "./live-note"
import { loadJob } from "./load-job"
import { mountRef } from "./mount-ref"
import { NavLink } from "./nav-link"
import { StatusChip } from "./status-chip"
import type { Found, Loaded } from "./types"

const UNREAD = "This job could not be read: the server answered"

type Props = { id: string; canEdit: boolean; onNavigate: (path: string) => void }

export function JobDetail({ id, canEdit, onNavigate }: Props) {
	const [loaded, setLoaded] = useState<Loaded<Found>>()
	const refresh = useMemo(() => () => void loadJob(id).then(setLoaded), [id])
	const first = useMemo(() => mountRef(refresh), [refresh])
	const poll = useMemo(() => intervalRef(refresh, POLL_MS), [refresh])

	const body = () => {
		if (loaded === undefined) return <p class="jobs-note">Loading the job…</p>
		if (loaded.kind === "failed") return <p class="problem">{`${UNREAD} ${loaded.status}.`}</p>

		const { job, events } = loaded.value
		const running = job.status === "running"

		return (
			<>
				<header class="job-head">
					<h2>{jobTitle(job)}</h2>
					<p class="job-state" role="status">
						<StatusChip status={job.status} />
					</p>
					{running && <LiveNote poll={poll} />}
					{canEdit && running && job.kind === "batch" && <CancelButton job={job} onCanceled={refresh} />}
				</header>
				{job.kind === "batch" && <BatchProgress counts={job.counts} />}
				<div class="job-columns">
					<JobFacts job={job} />
					<JobTimeline events={events} />
				</div>
				<LeftOut events={events} />
			</>
		)
	}

	return (
		<main class="jobs-pane job-detail" id="jobs" ref={first}>
			<p class="crumbs">
				<NavLink href={JOBS_PATH} onNavigate={onNavigate}>
					All jobs
				</NavLink>
			</p>
			{body()}
		</main>
	)
}
