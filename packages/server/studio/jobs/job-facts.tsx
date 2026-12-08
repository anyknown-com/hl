import { plural } from "../plural"
import { clockTime } from "./clock-time"
import { costText } from "./cost-text"
import { seconds } from "./seconds"
import type { Job } from "./types"

const tokens = (count: number) => count.toLocaleString("en")

export function JobFacts({ job }: { job: Job }) {
	const { usage } = job
	const ended = job.endedAt === undefined ? "" : `, ended after ${seconds(job.endedAt - job.createdAt)}`

	return (
		<section class="job-facts" aria-labelledby="facts-heading">
			<h3 id="facts-heading">Details</h3>
			<dl>
				<dt>Started</dt>
				<dd>
					{clockTime(job.createdAt)} by {job.by}
					{ended}
				</dd>
				<dt>Sent as</dt>
				<dd>{job.kind === "batch" ? "Message Batch, at half price" : "Direct requests"}</dd>
				<dt>Languages</dt>
				<dd>{job.locales.join(", ")}</dd>
				{job.namespaces.length > 0 && (
					<>
						<dt>Namespaces</dt>
						<dd>{job.namespaces.join(", ")}</dd>
					</>
				)}
				<dt>Messages</dt>
				<dd>
					{job.translated.toLocaleString("en")} of {plural(job.messages, "message")} translated
					{job.rejected > 0 && `, ${job.rejected.toLocaleString("en")} rejected`}
				</dd>
				<dt>Requests</dt>
				<dd>{job.requests.toLocaleString("en")}</dd>
				{job.batchId !== undefined && (
					<>
						<dt>Batch</dt>
						<dd>
							<code>{job.batchId}</code>
						</dd>
					</>
				)}
				<dt>Tokens</dt>
				<dd>
					{tokens(usage.input)} input, {tokens(usage.cacheWrite)} cache write, {tokens(usage.cacheRead)} cache
					read, {tokens(usage.output)} output
				</dd>
				<dt>Cost</dt>
				<dd>{costText(job)}</dd>
				{job.commit !== undefined && (
					<>
						<dt>Commit</dt>
						<dd>
							<a href={job.url}>
								<code>{job.commit.slice(0, 7)}</code>
							</a>
						</dd>
					</>
				)}
				{job.error !== undefined && (
					<>
						<dt>Error</dt>
						<dd class="problem">{job.error}</dd>
					</>
				)}
			</dl>
		</section>
	)
}
