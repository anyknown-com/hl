import type { CatalogStatus } from "@anyknown/hl/core"
import type { z } from "zod"
import type { loginStateSchema, sessionSchema } from "./schemas"
import type { RepoWriter } from "./write"

export type Env = {
	OAUTH_KV: KVNamespace
	STUDIO_BUCKET: R2Bucket
	REPO_WRITER: DurableObjectNamespace<RepoWriter>
	ORIGIN: string
	REPO: string
	BRANCH: string
	CONFIG_PATH: string
	ALLOWED_LOGINS: string[]
	GITHUB_APP_ID: string
	GITHUB_CLIENT_ID: string
	GITHUB_CLIENT_SECRET: string
	GITHUB_APP_PRIVATE_KEY: string
	GITHUB_WEBHOOK_SECRET: string
	TOKEN_KEY: string
	ANTHROPIC_API_KEY: string
}

export type Session = z.output<typeof sessionSchema>

export type AppEnv = { Bindings: Env; Variables: { session: Session; sessionId: string } }

export type Access = Session["access"]

export type Grant = Pick<Session, "login" | "access">

export type Tokens = Session["tokens"]

export type LoginState = z.output<typeof loginStateSchema>

export type LoginFlow = Omit<LoginState, "verifier">

export type Head = { commit: string; key: string; config: string; catalog: string; lock: string | null }

export type Pointer = { head: Head; checkedAt: number }

export type Snapshot = CatalogStatus & { source: string; human: string[]; locales: string[] }

export type Catalog = { commit: string; snapshot: Snapshot }
