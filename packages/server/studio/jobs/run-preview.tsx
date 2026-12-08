import { plural } from "../plural"
import { money } from "./money"
import type { Preview } from "./types"

export function RunPreview({ preview }: { preview: Preview }) {
	if (preview.messages === 0) return <p>Nothing is missing or stale in these languages and namespaces.</p>

	const how =
		preview.kind === "batch"
			? "They go as one Message Batch, at half price. Most batches end within an hour, and every batch within 24 hours."
			: "They go to Claude directly and end in a few minutes."

	return (
		<>
			<p class="preview-count">
				{plural(preview.messages, "message")} in {plural(preview.requests, "request")}, about{" "}
				<strong>{money(preview.estimate)}</strong>
			</p>
			<p>
				{how} You can translate {preview.left.toLocaleString("en")} more messages today.
			</p>
		</>
	)
}
