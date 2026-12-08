import type { JobEvent } from "./types"

type Missed = Extract<JobEvent, { type: "rejected" | "skipped" }>

const missed = (event: JobEvent): event is Missed =>
	(event.type === "rejected" && event.round === 2) || event.type === "skipped"

export function LeftOut({ events }: { events: JobEvent[] }) {
	const items = events.filter(missed)

	if (items.length === 0) return null

	return (
		<section class="left-out" aria-labelledby="left-out-heading">
			<h3 id="left-out-heading">Left out</h3>
			<table>
				<thead>
					<tr>
						<th scope="col">Language</th>
						<th scope="col">Key</th>
						<th scope="col">Reason</th>
					</tr>
				</thead>
				<tbody>
					{items.map(({ locale, key, reason }) => (
						<tr key={`${locale} ${key}`}>
							<td>
								<code>{locale}</code>
							</td>
							<td>
								<code>{key}</code>
							</td>
							<td>{reason}</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	)
}
