import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"

export function writeFiles(root: string, files: Map<string, string>, owned: string[] = []): void {
	for (const path of owned) rmSync(join(root, path), { recursive: true, force: true })

	for (const [path, text] of files) {
		const file = join(root, path)

		mkdirSync(dirname(file), { recursive: true })
		writeFileSync(file, text)
	}
}
