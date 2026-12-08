import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"

export function listFiles(dir: string, recursive: boolean, extension: string): string[] {
	if (!existsSync(dir)) return []

	return readdirSync(dir, { recursive, encoding: "utf8" })
		.filter((name) => name.endsWith(extension))
		.map((name) => join(dir, name))
}
