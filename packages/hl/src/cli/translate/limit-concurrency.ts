export function limitConcurrency<A, R>(run: (arg: A) => Promise<R>, limit: number): (arg: A) => Promise<R> {
	const waiting: (() => void)[] = []
	let active = 0

	return async (arg) => {
		if (active < limit) active++
		else await new Promise<void>((resolve) => waiting.push(resolve))

		try {
			return await run(arg)
		} finally {
			const next = waiting.shift()

			if (next === undefined) active--
			else next()
		}
	}
}
