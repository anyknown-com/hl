import { SEARCH_ID, STEPS } from "./constants"
import type { KeyActions } from "./types"

export function navigationKeys(event: KeyboardEvent, { move, open, close }: KeyActions): void {
	const target = event.target as HTMLElement
	const search = document.getElementById(SEARCH_ID)
	const free = target === document.body || target === search
	const onRow = target.classList.contains("key")
	const step = STEPS[event.key]

	if (event.key === "Escape" && target !== search) return close()
	if (event.key === "Enter" && free) return open()
	if (step === undefined || !(free || onRow)) return

	event.preventDefault()
	move(step, onRow)
}
