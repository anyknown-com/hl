export function store(key: string, value: unknown): void {
	if (value === undefined) localStorage.removeItem(key)
	else localStorage.setItem(key, JSON.stringify(value))
}
