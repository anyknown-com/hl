import { EventText } from "./event-text"
import type { JobEvent } from "./types"

const TIME = new Intl.DateTimeFormat("en", {
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	hour12: false,
})

export function JobTimeline({ events }: { events: JobEvent[] }) {
	return (
		<section class="job-log" aria-labelledby="log-heading">
			<h3 id="log-heading">Log</h3>
			<ol class="timeline">
				{events.map((event) => (
					<li key={JSON.stringify(event)} class={event.type}>
						<time dateTime={new Date(event.at).toISOString()}>{TIME.format(event.at)}</time>
						<p>
							<EventText event={event} />
						</p>
					</li>
				))}
			</ol>
		</section>
	)
}
