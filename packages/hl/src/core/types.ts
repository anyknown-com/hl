import type { z } from "zod"
import type { buildSchema, configSchema, metaSchema } from "./schemas"

export type Config = z.output<typeof configSchema>

export type Target = Config["targets"][string]

export type Meta = z.output<typeof metaSchema>

export type Messages = Map<string, string>

export type Catalog = {
	messages: Map<string, Messages>
	meta: Map<string, Meta>
}

export type Project = { config: Config; catalog: Catalog }

export type Files = ReadonlyMap<string, string>

export type ProjectInput = { config: Config; files: Files }

export type BuildInput = ProjectInput & { builtAt: string }

export type Problem = { file: string; key: string; issue: string }

export type Output = { files: Map<string, string>; owned: string[] }

export type BuildOutput = Output & { problems: Problem[] }

export type EditOutput = { files: Map<string, string>; problems: Problem[] }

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

export type Build = z.output<typeof buildSchema>

export type Store = {
	exists: (key: string) => Promise<boolean>
	read: (key: string) => Promise<unknown>
	write: (key: string, body: string, cacheControl: string) => Promise<void>
}

export type Published =
	| { status: "unchanged"; version: number }
	| { status: "published"; version: number; uploaded: number; total: number }
