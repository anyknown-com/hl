export function pathUnder(dir: string, path: string): string | undefined {
	if (dir === "") return path

	return path.startsWith(`${dir}/`) ? path.slice(dir.length + 1) : undefined
}
