import { Icon } from "./icon"

export function EmptyGrid({ catalogEmpty, onClear }: { catalogEmpty: boolean; onClear: () => void }) {
	if (catalogEmpty)
		return (
			<div class="no-keys">
				<p class="title">This catalog has no keys yet</p>
				<p>Add messages to the source locale files and push; they show up here.</p>
			</div>
		)

	return (
		<div class="no-keys">
			<Icon name="search" />
			<p class="title">No keys match</p>
			<p>Try another search, namespace or language.</p>
			<button type="button" onClick={onClear}>
				Clear the search and filters
			</button>
		</div>
	)
}
