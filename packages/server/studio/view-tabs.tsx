import { HISTORY_PATH, KEYS_PATH } from "./constants"
import { filterUrl } from "./filter-url"
import { JOBS_PATH } from "./jobs"
import { plainClick } from "./plain-click"
import type { Filter, StudioView } from "./types"

type Props = { view: StudioView; filter: Filter; onView: (view: StudioView) => void }

export function ViewTabs({ view, filter, onView }: Props) {
	const tab = (to: StudioView, href: string, label: string) => (
		<a
			href={href}
			class="view-tab"
			aria-current={view === to ? "page" : undefined}
			onClick={(event: MouseEvent) => {
				if (!plainClick(event)) return

				event.preventDefault()
				onView(to)
			}}
		>
			{label}
		</a>
	)

	return (
		<nav class="views" aria-label="Views">
			{tab("keys", filterUrl(filter, KEYS_PATH), "Keys")}
			{tab("history", HISTORY_PATH, "History")}
			{tab("jobs", JOBS_PATH, "Jobs")}
		</nav>
	)
}
