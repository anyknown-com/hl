import { localeName } from "../locale-name"
import { formFilter } from "./form-filter"
import type { HistoryFilter } from "./types"

type Props = { filter: HistoryFilter; locales: string[]; onFilter: (filter: HistoryFilter) => void }

export function HistoryFilters({ filter, locales, onFilter }: Props) {
	const empty = Object.values(filter).every((value) => value === undefined)

	const submit = (event: Event) => {
		event.preventDefault()
		onFilter(formFilter(event.currentTarget as HTMLFormElement))
	}

	return (
		<form class="history-filters" aria-label="Filter changes" onSubmit={submit}>
			<label class="field">
				<span>Key</span>
				<input
					name="key"
					type="text"
					class="mono"
					value={filter.key ?? ""}
					placeholder="app.title"
					autocomplete="off"
					spellcheck={false}
				/>
			</label>
			<label class="field">
				<span>Language</span>
				<select
					name="locale"
					value={filter.locale ?? ""}
					onChange={(event) => onFilter(formFilter((event.currentTarget as HTMLSelectElement).form!))}
				>
					<option value="">All languages</option>
					{locales.map((locale) => (
						<option key={locale} value={locale}>
							{localeName(locale)} ({locale})
						</option>
					))}
				</select>
			</label>
			<label class="field">
				<span>Author</span>
				<input
					name="author"
					type="text"
					value={filter.author ?? ""}
					placeholder="GitHub login"
					autocomplete="off"
					spellcheck={false}
				/>
			</label>
			<button type="submit">Filter</button>
			{!empty && (
				<button type="button" class="quiet" onClick={() => onFilter({})}>
					Clear
				</button>
			)}
		</form>
	)
}
