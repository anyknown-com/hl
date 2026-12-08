import { USER_AGENT } from "../../src/constants.ts"

export const TEMPLATE = "wrangler.jsonc"

export const CONFIG_HEADER =
	"// Written by `pnpm --filter hl-server self-host` from ../wrangler.jsonc. Run it again to fill in what is missing."

export const GITHUB = "https://github.com"

export const CLOUDFLARE_API = "https://api.cloudflare.com/client/v4"

export const GITHUB_HEADERS = { accept: "application/vnd.github+json", "user-agent": USER_AGENT }

export const APP_NAME_MAX = 34

export const STATE_BYTES = 16

export const MANIFEST_CODE_TTL_MS = 60 * 60 * 1000

export const TOKEN_KEY_BYTES = 48

export const NAME_PATTERN = /^[a-z0-9][a-z0-9-]{0,62}$/

export const DOMAIN_PATTERN = /^$|^[a-z0-9-]+(\.[a-z0-9-]+)+$/i

export const QUESTIONS = [
	{ name: "REPO", text: "GitHub repository of the catalog, owner/name", pattern: /^[\w.-]+\/[\w.-]+$/ },
	{ name: "BRANCH", text: "Branch that the server reads and commits to", pattern: /^\S+$/ },
	{ name: "CONFIG_PATH", text: "Path of hl.config.json in the repository", pattern: /^\S+$/ },
	{ name: "PUBLISH_PROJECT", text: "Project in hl.config.json that publish uploads", pattern: /^\S+$/ },
	{ name: "PUBLISH_TARGET", text: "Target that publish uploads, for example web", pattern: /^\S+$/ },
] as const

export const APP_SECRETS: readonly string[] = [
	"GITHUB_CLIENT_SECRET",
	"GITHUB_APP_PRIVATE_KEY",
	"GITHUB_WEBHOOK_SECRET",
]

export const ANTHROPIC_SECRET = "ANTHROPIC_API_KEY"

export const OPENERS: Partial<Record<NodeJS.Platform, string>> = { darwin: "open", win32: "explorer" }

export const DONE_PAGE =
	'<!doctype html><meta charset="utf-8" /><title>hl</title><p>The GitHub App is created. Go back to the terminal.</p>'

export const NO_SUBDOMAIN =
	"The Cloudflare account has no workers.dev subdomain yet. Open Workers & Pages in the dashboard once, then run this again."
