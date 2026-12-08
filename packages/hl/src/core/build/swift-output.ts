import { GENERATED_HEADER } from "../constants"
import { joinPath } from "../path/join-path"
import { pathUnder } from "../path/path-under"
import type { Files, Output } from "../types"

export function swiftOutput(files: Files, dir: string, generated: [string, string][]): Output {
	const stale = [...files].filter(([path, text]) => {
		const name = pathUnder(dir, path)

		return name?.endsWith(".swift") === true && !name.includes("/") && text.startsWith(GENERATED_HEADER)
	})

	return {
		files: new Map(generated.map(([name, text]) => [joinPath(dir, name), text])),
		owned: stale.map(([path]) => path),
	}
}
