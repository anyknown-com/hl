import { SEARCH_ID } from "./constants"

export function focusSearch(event: KeyboardEvent): void {
	const search = document.getElementById(SEARCH_ID) as HTMLInputElement

	event.preventDefault()
	search.focus()
	search.select()
}
