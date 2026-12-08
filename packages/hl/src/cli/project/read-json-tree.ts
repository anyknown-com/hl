import { existsSync, readdirSync } from "node:fs"
import { join, relative, sep } from "node:path"
import type { z } from "zod"
import { readJson } from "./read-json"

export function readJsonTree<T extends z.ZodType>(
	dir: string,
	schema: T,
	except?: string,
): Map<string, z.output<T>> {
	if (!existsSync(dir)) return new Map()

	const namespaces = readdirSync(dir, { recursive: true, encoding: "utf8" })
		.filter((file) => file.endsWith(".json"))
		.map((file) => file.slice(0, -".json".length).replaceAll(sep, "/"))
		.filter((namespace) => namespace !== except)
		.toSorted()

	const dotted = namespaces.find((namespace) => namespace.includes("."))

	if (dotted !== undefined) {
		throw new Error(`${relative(process.cwd(), join(dir, dotted))}.json: a namespace cannot contain "."`)
	}

	return new Map(namespaces.map((namespace) => [namespace, readJson(join(dir, `${namespace}.json`), schema)]))
}
