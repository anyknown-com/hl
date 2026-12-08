export function joinPath(...parts: string[]): string {
	const segments: string[] = []

	for (const segment of parts.join("/").split("/")) {
		if (segment === ".." && segments.length > 0 && segments.at(-1) !== "..") segments.pop()
		else if (segment !== "" && segment !== ".") segments.push(segment)
	}

	return segments.join("/")
}
