import { plural } from "../plural"
import { BATCH_STATUS, COUNT_LABELS } from "./constants"
import { RetryWay } from "./retry-way"
import type { Counts, JobEvent } from "./types"

const countText = (counts: Counts) =>
	(Object.keys(COUNT_LABELS) as (keyof Counts)[])
		.filter((name) => counts[name] > 0)
		.map((name) => `${counts[name].toLocaleString("en")} ${COUNT_LABELS[name]}`)
		.join(", ")

const where = (locale: string, key: string) => (
	<>
		<code>{locale}</code> <code>{key}</code>
	</>
)

const inRequests = (requests?: number) => (requests === undefined ? "" : ` in ${plural(requests, "request")}`)

export function EventText({ event }: { event: JobEvent }) {
	switch (event.type) {
		case "started":
			return (
				<>{`Started: ${plural(event.messages, "message")}${inRequests(event.requests)}, into ${event.locales.join(", ")}.`}</>
			)
		case "submitted":
			return (
				<>
					Sent {plural(event.requests, "request")} as Message Batch <code>{event.batchId}</code>.
				</>
			)
		case "status":
			return <>{`${BATCH_STATUS[event.status] ?? event.status}: ${countText(event.counts)}.`}</>
		case "rejected":
			return (
				<>
					Rejected {where(event.locale, event.key)}: {event.reason}.{" "}
					{event.round === 1 ? "It goes again." : "Left out."}
				</>
			)
		case "retry":
			return (
				<>
					Retrying {plural(event.messages, "message")} in {plural(event.requests, "request")}
					<RetryWay batchId={event.batchId} />
				</>
			)
		case "skipped":
			return (
				<>
					Skipped {where(event.locale, event.key)}: {event.reason}.
				</>
			)
		case "committed":
			return (
				<>
					Committed {plural(event.translated, "message")} in{" "}
					<a href={event.url}>
						<code>{event.commit.slice(0, 7)}</code>
					</a>
					.
				</>
			)
		case "unchanged":
			return <>Nothing changed, so there was nothing to commit.</>
		case "problems":
			return (
				<>{`The build found ${plural(event.problems.length, "problem")}: ${event.problems.map(({ key, issue }) => `${key} ${issue}`).join("; ")}.`}</>
			)
		case "canceled":
			return <>Canceled by {event.by}.</>
		case "error":
			return <>Error: {event.error}</>
	}
}
