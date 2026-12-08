import type { z } from "zod"
import { joinPath } from "../path/join-path"
import { pathUnder } from "../path/path-under"
import type { Files } from "../types"
import { parseJson } from "./parse-json"

export function readJsonTree<T extends z.ZodType>(
	files: Files,
	dir: string,
	schema: T,
	except: string[] = [],
): Map<string, z.output<T>> {
	const namespaces = [...files.keys()]
		.map((path) => pathUnder(dir, path) ?? "")
		.filter((name) => name.endsWith(".json"))
		.map((name) => name.slice(0, -".json".length))
		.filter((namespace) => !except.includes(namespace))
		.toSorted()

	const dotted = namespaces.find((namespace) => namespace.includes("."))

	if (dotted !== undefined) throw new Error(`${joinPath(dir, dotted)}.json: a namespace cannot contain "."`)

	const file = (namespace: string) => joinPath(dir, `${namespace}.json`)

	return new Map(
		namespaces.map((namespace) => [
			namespace,
			parseJson(file(namespace), files.get(file(namespace))!, schema),
		]),
	)
}
