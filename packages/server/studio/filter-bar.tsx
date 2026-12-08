import { FLAG_LABELS } from "./constants"
import { fieldValue } from "./field-value"
import { localeName } from "./locale-name"
import { plural } from "./plural"
import type { Filter, Flag } from "./types"

type Props = {
	filter: Filter
	locales: string[]
	shown: number
	total: number
	onFilter: (filter: Filter) => void
}

export function FilterBar({ filter, locales, shown, total, onFilter }: Props) {
	const count =
		shown === total ? plural(total, "key") : `${shown.toLocaleString("en")} of ${plural(total, "key")}`

	const flag = (name: Flag) => (event: Event) =>
		onFilter({ ...filter, [name]: (event.currentTarget as HTMLInputElement).checked || undefined })

	return (
		<form class="filters" role="search" onSubmit={(event) => event.preventDefault()}>
			<label class="field search">
				<span>Search</span>
				<input
					type="search"
					placeholder="Key or text"
					value={filter.text ?? ""}
					onInput={(event) => onFilter({ ...filter, text: fieldValue(event) || undefined })}
				/>
			</label>
			<label class="field">
				<span>Locale</span>
				<select onChange={(event) => onFilter({ ...filter, locale: fieldValue(event) || undefined })}>
					<option value="" selected={filter.locale === undefined}>
						All locales
					</option>
					{locales.map((locale) => (
						<option key={locale} value={locale} selected={filter.locale === locale}>
							{localeName(locale)} ({locale})
						</option>
					))}
				</select>
			</label>
			<fieldset class="flags">
				<legend>Show only</legend>
				{(Object.keys(FLAG_LABELS) as Flag[]).map((name) => (
					<label key={name} class="flag">
						<input type="checkbox" checked={filter[name] === true} onChange={flag(name)} />
						{FLAG_LABELS[name]}
					</label>
				))}
			</fieldset>
			<p class="count" role="status">
				{count}
			</p>
		</form>
	)
}
