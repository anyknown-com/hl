import { POLL_MS } from "./constants"

export function LiveNote({ poll }: { poll: (element: HTMLElement | null) => void }) {
	return (
		<span class="live-note" ref={poll}>
			<span class="pulse" aria-hidden="true" />
			Updates every {POLL_MS / 1000} seconds
		</span>
	)
}
