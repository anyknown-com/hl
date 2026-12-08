export function mountRef(task: () => void) {
	return (element: HTMLElement | null) => {
		if (element !== null) task()
	}
}
