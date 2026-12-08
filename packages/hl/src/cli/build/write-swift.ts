import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs"
import { join } from "node:path"
import { GENERATED_HEADER } from "../constants"
import { writeFile } from "./write-file"

export function writeSwift(dir: string, files: [string, string][]): void {
	const generated = (name: string) => readFileSync(join(dir, name), "utf8").startsWith(GENERATED_HEADER)

	const stale = existsSync(dir)
		? readdirSync(dir).filter((name) => name.endsWith(".swift") && generated(name))
		: []

	for (const name of stale) rmSync(join(dir, name))

	for (const [name, content] of files) writeFile(join(dir, name), content)
}
