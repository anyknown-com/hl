export async function readLines(
	reader: ReadableStreamDefaultReader<Uint8Array>,
	onLine: (line: string) => void,
	decoder = new TextDecoder(),
	rest = "",
): Promise<void> {
	const { done, value } = await reader.read()
	const lines = `${rest}${decoder.decode(value, { stream: !done })}`.split("\n")
	const next = done ? "" : lines.pop()!

	lines.filter(Boolean).forEach(onLine)

	if (!done) await readLines(reader, onLine, decoder, next)
}
