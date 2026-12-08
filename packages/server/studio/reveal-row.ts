import { ROW_REM } from "./constants"

export function revealRow(index: number, focus: boolean): void {
	const scroller = document.querySelector<HTMLElement>(".table-scroll")

	if (scroller === null) return

	const row = ROW_REM * parseFloat(getComputedStyle(document.documentElement).fontSize)
	const room = scroller.clientHeight - (scroller.querySelector("thead")?.offsetHeight ?? 0)
	const top = index * row

	if (top < scroller.scrollTop) scroller.scrollTop = top
	else if (top + row > scroller.scrollTop + room) scroller.scrollTop = top + row - room

	if (focus)
		scroller.querySelector<HTMLElement>(`[aria-rowindex="${index + 2}"] .key`)?.focus({ preventScroll: true })
}
