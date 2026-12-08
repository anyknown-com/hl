export function plainClick(event: MouseEvent): boolean {
	return !(event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
}
