import { useMemo, useState } from "hono/jsx/dom"
import { intervalRef } from "../interval-ref"
import { POLL_MS } from "./constants"
import { JobTable } from "./job-table"
import { LiveNote } from "./live-note"
import { loadJobs } from "./load-jobs"
import { mountRef } from "./mount-ref"
import type { Job, Loaded } from "./types"

const UNREAD = "The jobs could not be read: the server answered"

const NO_JOBS = "No jobs yet. Saves that translate messages and bulk runs show up here."

type Props = { canRun: boolean; onNavigate: (path: string) => void; onRun: () => void }

export function JobList({ canRun, onNavigate, onRun }: Props) {
	const [loaded, setLoaded] = useState<Loaded<Job[]>>()
	const first = useMemo(() => mountRef(() => void loadJobs().then(setLoaded)), [])
	const poll = useMemo(() => intervalRef(() => void loadJobs().then(setLoaded), POLL_MS), [])
	const jobs = loaded?.kind === "loaded" ? loaded.value : []
	const running = jobs.some(({ status }) => status === "running")

	const body = () => {
		if (loaded === undefined) return <p class="jobs-note">Loading the jobs…</p>
		if (loaded.kind === "failed") return <p class="problem">{`${UNREAD} ${loaded.status}.`}</p>
		if (jobs.length === 0) return <p class="jobs-note">{NO_JOBS}</p>

		return <JobTable jobs={jobs} onNavigate={onNavigate} />
	}

	return (
		<main class="jobs-pane" id="jobs" ref={first}>
			<header class="jobs-head">
				<div>
					<h2>Jobs</h2>
					<p>Every time this server asks Claude to translate: saves and bulk runs, newest first.</p>
				</div>
				{running && <LiveNote poll={poll} />}
				{canRun && (
					<button type="button" class="primary" onClick={onRun}>
						Translate missing…
					</button>
				)}
			</header>
			{body()}
		</main>
	)
}
