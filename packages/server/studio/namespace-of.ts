export function namespaceOf(key: string): string {
	const dot = key.indexOf(".")

	return dot === -1 ? key : key.slice(0, dot)
}
