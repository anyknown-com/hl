import { createInterface } from "node:readline"

export function createPrompt() {
	const lines = createInterface({ input: process.stdin, terminal: false })
	const next = lines[Symbol.asyncIterator]()

	lines.pause()

	const ask = async (question: string, fallback = "") => {
		process.stdout.write(fallback ? `${question} [${fallback}]: ` : `${question}: `)
		lines.resume()

		const { value, done } = await next.next()

		lines.pause()

		if (done) throw new Error("The input ended before an answer.")
		if (!process.stdin.isTTY) process.stdout.write(`${value}\n`)

		return value.trim() || fallback
	}

	return { ask, close: () => lines.close() }
}
