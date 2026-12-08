import type { AuthRequest, OAuthHelpers } from "@cloudflare/workers-oauth-provider"
import type { CatalogStatus } from "@anyknown/hl/core"
import type { z } from "zod"
import type { grantPropsSchema, loginStateSchema, sessionSchema, upstreamDataSchema } from "./schemas"
import type { HistoryWarmer } from "./warmer"
import type { RepoWriter } from "./write"

export type Env = {
	OAUTH_KV: KVNamespace
	STUDIO_BUCKET: R2Bucket
	PUBLIC_BUCKET: R2Bucket
	REPO_WRITER: DurableObjectNamespace<RepoWriter>
	HISTORY_WARMER: DurableObjectNamespace<HistoryWarmer>
	ANONYMOUS_LIMIT: RateLimit
	HISTORY_LIMIT: RateLimit
	BUNDLES: "worker" | "edge"
	ORIGIN: string
	REPO: string
	BRANCH: string
	CONFIG_PATH: string
	PUBLISH_PROJECT: string
	PUBLISH_TARGET: string
	ALLOWED_LOGINS: string[]
	GITHUB_APP_ID: string
	GITHUB_CLIENT_ID: string
	GITHUB_CLIENT_SECRET: string
	GITHUB_APP_PRIVATE_KEY: string
	GITHUB_WEBHOOK_SECRET: string
	TOKEN_KEY: string
	ANTHROPIC_API_KEY?: string
	BATCH_THRESHOLD?: string
	OAUTH_PROVIDER: OAuthHelpers
}

export type Session = z.output<typeof sessionSchema>

export type AppEnv = { Bindings: Env; Variables: { session: Session; sessionId: string } }

export type Access = Session["access"]

export type Grant = Pick<Session, "id" | "login" | "access">

export type Tokens = Session["tokens"]

export type LoginState = z.output<typeof loginStateSchema>

export type LoginFlow = Omit<LoginState, "verifier">

export type McpLogin = z.output<typeof upstreamDataSchema> & { flow: "mcp"; request: AuthRequest }

export type GrantProps = z.output<typeof grantPropsSchema>

export type Head = { commit: string; key: string; config: string; catalog: string; lock: string | null }

export type Pointer = { head: Head; checkedAt: number }

export type Snapshot = CatalogStatus & { source: string; human: string[]; locales: string[] }

export type Catalog = { commit: string; snapshot: Snapshot }
