import { FLAG_LABELS } from "./constants"
import { plural } from "./plural"
import type { Filter, Flag } from "./types"

type Props = { filter: Filter; shown: number; total: number; onFilter: (filter: Filter) => void }

export function FilterBar({ filter, shown, total, onFilter }: Props) {
	const count =
		shown === total ? plural(total, "key") : `${shown.toLocaleString("en")} of ${plural(total, "key")}`

	const flag = (name: Flag) => (event: Event) =>
		onFilter({ ...filter, [name]: (event.currentTarget as HTMLInputElement).checked || undefined })

	return (
		<div class="filter-bar">
			<fieldset class="flags">
				<legend>Show only</legend>
				{(Object.keys(FLAG_LABELS) as Flag[]).map((name) => (
					<label key={name} class={`flag ${name}`}>
						<input type="checkbox" checked={filter[name] === true} onChange={flag(name)} />
						<span class="swatch" aria-hidden="true" />
						{FLAG_LABELS[name]}
					</label>
				))}
			</fieldset>
			<p class="count" role="status">
				{count}
			</p>
		</div>
	)
}
