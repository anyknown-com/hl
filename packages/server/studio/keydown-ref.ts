export function keydownRef(handler: (event: KeyboardEvent) => void) {
	return (element: HTMLElement | null) => {
		if (element === null) return

		document.addEventListener("keydown", handler)

		return () => document.removeEventListener("keydown", handler)
	}
}
