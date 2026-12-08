import { MODIFIER, SEARCH_ID } from "./constants"
import { fieldValue } from "./field-value"
import { Icon } from "./icon"
import type { Filter } from "./types"

type Props = { filter: Filter; onFilter: (filter: Filter) => void }

export function SearchField({ filter, onFilter }: Props) {
	return (
		<form class="search" role="search" onSubmit={(event) => event.preventDefault()}>
			<label for={SEARCH_ID} class="sr">
				Search keys and messages
			</label>
			<Icon name="search" />
			<input
				id={SEARCH_ID}
				type="search"
				placeholder="Search keys and messages"
				autocomplete="off"
				spellcheck={false}
				aria-keyshortcuts="Meta+K Control+K"
				value={filter.text ?? ""}
				onInput={(event) => onFilter({ ...filter, text: fieldValue(event) || undefined })}
			/>
			<kbd aria-hidden="true">{MODIFIER}K</kbd>
		</form>
	)
}
