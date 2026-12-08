export function intervalRef(task: () => void, ms: number) {
	return (element: HTMLElement | null) => {
		if (element === null) return

		const timer = setInterval(task, ms)

		return () => clearInterval(timer)
	}
}
