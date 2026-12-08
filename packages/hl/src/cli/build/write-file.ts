import { mkdirSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"

export function writeFile(path: string, content: string): void {
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, content)
}
