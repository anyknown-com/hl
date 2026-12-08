import type { Catalog } from "../types"
import { HistoryFeed } from "./history-feed"
import type { HistoryActions } from "./types"

type Props = {
	entryKey: string
	open: boolean
	onToggle: () => void
	catalog: Catalog
	locales: string[]
	actions: HistoryActions
}

export function KeyHistory({ entryKey, open, onToggle, catalog, locales, actions }: Props) {
	return (
		<section class="key-history" aria-labelledby="key-history-toggle">
			<h3 class="messages-heading">
				<button
					id="key-history-toggle"
					type="button"
					class="disclosure"
					aria-expanded={open ? "true" : "false"}
					aria-controls="key-history-feed"
					onClick={onToggle}
				>
					History
				</button>
			</h3>
			<div id="key-history-feed" hidden={!open}>
				{open && (
					<HistoryFeed
						filter={{ key: entryKey }}
						only={entryKey}
						locales={locales}
						nothing="No changes to this key"
						catalog={catalog}
						actions={actions}
					/>
				)}
			</div>
		</section>
	)
}
