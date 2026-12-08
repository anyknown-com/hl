export function popstateRef(handler: () => void) {
	return (element: HTMLElement | null) => {
		if (element === null) return

		window.addEventListener("popstate", handler)

		return () => window.removeEventListener("popstate", handler)
	}
}
