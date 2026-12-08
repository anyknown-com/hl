import type { Child } from "hono/jsx"
import { filterUrl } from "./filter-url"
import type { Filter } from "./types"

type Props = { to: Filter; current: boolean; onFilter: (filter: Filter) => void; children: Child }

export function FilterLink({ to, current, onFilter, children }: Props) {
	const follow = (event: MouseEvent) => {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return

		event.preventDefault()
		onFilter(to)
	}

	return (
		<a href={filterUrl(to)} class="item" aria-current={current ? "true" : undefined} onClick={follow}>
			{children}
		</a>
	)
}
