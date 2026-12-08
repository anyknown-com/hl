import type { z } from "zod"
import type { configSchema, metaSchema } from "./schemas"

export type Config = z.output<typeof configSchema>

export type Target = Config["targets"][string]

export type Meta = z.output<typeof metaSchema>

export type Messages = Map<string, string>

export type Catalog = {
	messages: Map<string, Messages>
	meta: Map<string, Meta>
}

export type Project = { config: Config; catalog: Catalog }

export type CliOptions = {
	config: string
	builtAt?: string
	locales?: string[]
	model?: string
	target?: string
	to?: string
}

export type ArgumentType = "number" | "string"

export type AccessorLeaf = {
	kind: "getter" | "message" | "map"
	key: string
	path: string[]
	args: string
	message: string
}

export type SwiftParameter = { label: string; type: "Int" | "String"; entry: string }

export type AccessorTree = Map<string, AccessorTree | AccessorLeaf>

export type Store = {
	exists: (key: string) => Promise<boolean>
	read: (key: string) => Promise<unknown>
	write: (key: string, body: string, cacheControl: string) => Promise<void>
}
