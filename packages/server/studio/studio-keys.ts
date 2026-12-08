import { focusSearch } from "./focus-search"
import { navigationKeys } from "./navigation-keys"
import type { KeyActions } from "./types"

export function studioKeys(event: KeyboardEvent, actions: KeyActions): void {
	if (event.isComposing || event.altKey || event.shiftKey) return
	if (event.metaKey || event.ctrlKey) return event.key === "k" ? focusSearch(event) : undefined

	navigationKeys(event, actions)
}
