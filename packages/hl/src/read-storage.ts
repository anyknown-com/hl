export function readStorage<T>(key: string): T | undefined {
	try {
		return JSON.parse(localStorage.getItem(key) ?? "null") ?? undefined
	} catch {
		return undefined
	}
}
