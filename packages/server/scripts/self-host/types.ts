import type { z } from "zod"
import type { appSchema, configSchema, secretsFileSchema, whoamiSchema } from "./schemas.ts"

export type WranglerConfig = z.infer<typeof configSchema>

export type Vars = WranglerConfig["vars"]

export type App = z.infer<typeof appSchema>

export type SecretsFile = z.infer<typeof secretsFileSchema>

export type Account = z.infer<typeof whoamiSchema>["accounts"][number]

export type OwnerKind = "User" | "Organization"

export type Files = { config: string; secrets: string }

export type WranglerOptions = { input?: string; live?: boolean }

export type Deps = {
	dir: string
	ask: (question: string, fallback?: string) => Promise<string>
	print: (line: string) => void
	wrangler: (args: string[], options?: WranglerOptions) => Promise<string>
	build: () => Promise<void>
	open: (url: string) => void
	fetch: (url: string, init?: RequestInit) => Promise<Response>
}

export type Asking = Pick<Deps, "ask" | "print">

export type Instance = {
	name: string
	files: Files
	config: WranglerConfig
	changed: boolean
	kind: OwnerKind
	have: string[] | undefined
	translate: boolean
}
