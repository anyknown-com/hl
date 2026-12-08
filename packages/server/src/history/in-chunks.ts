export async function inChunks<T, R>(items: T[], size: number, run: (item: T) => Promise<R>): Promise<R[]> {
	const results: R[] = []

	for (let start = 0; start < items.length; start += size) {
		// oxlint-disable-next-line no-await-in-loop
		results.push(...(await Promise.all(items.slice(start, start + size).map(run))))
	}

	return results
}
