export function changedPaths(before: Map<string, string>, after: Map<string, string>): string[] {
	const paths = new Set([...before.keys(), ...after.keys()])

	return [...paths].filter((path) => before.get(path) !== after.get(path))
}
