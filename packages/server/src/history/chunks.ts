export function chunks<T>(items: T[], size: number): T[][] {
	return [...Array(Math.ceil(items.length / size)).keys()].map((index) =>
		items.slice(index * size, (index + 1) * size),
	)
}
