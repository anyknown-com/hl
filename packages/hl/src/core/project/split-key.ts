export function splitKey(fullKey: string): [string, string] {
	const dot = fullKey.indexOf(".")

	return [fullKey.slice(0, dot), fullKey.slice(dot + 1)]
}
