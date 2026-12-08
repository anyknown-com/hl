export function percent(part: number, total: number): number {
	return total === 0 ? 0 : Math.floor((part / total) * 100)
}
