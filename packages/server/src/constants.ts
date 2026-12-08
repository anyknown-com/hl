export const USER_AGENT = "hl-server"

export const GITHUB_API = "https://api.github.com"

export const GITHUB_OAUTH = "https://github.com/login/oauth"

export const CALLBACK_PATH = "/oauth/github/callback"

export const AUTHORIZE_PATH = "/oauth/authorize"

export const TOKEN_PATH = "/oauth/token"

export const REGISTER_PATH = "/oauth/register"

export const MCP_PATH = "/mcp"

export const STUDIO_PATH = "/studio"

export const WEBHOOK_PATH = "/api/github/webhook"

export const WEBHOOK_MAX_BYTES = 1024 * 1024

export const WRITE_MAX_BYTES = 256 * 1024

export const DELIVERY_PREFIX = "delivery:"

export const DELIVERY_TTL_SECONDS = 10 * 60

export const SESSION_COOKIE = "hl-session"

export const LOGIN_COOKIE = "hl-login"

export const SESSION_PREFIX = "session:"

export const LOGIN_PREFIX = "login:"

export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60

export const LOGIN_TTL_SECONDS = 10 * 60

export const CHECK_INTERVAL_MS = 60 * 60 * 1000

export const APP_TOKEN_MARGIN_MS = 5 * 60 * 1000

export const HEAD_MAX_AGE_MS = 5 * 60 * 1000

export const IV_BYTES = 12

export const BLOB_BATCH = 200

export const SNAPSHOT_VERSION = 1

export const HEAD_OBJECT = "heads"

export const COMMIT_KEYS = 3

export const SEARCH_LIMIT = 50

export const SEARCH_LIMIT_MAX = 500

export const MCP_SCOPES = ["read", "write"]

export const STEPS_TYPE = "application/x-ndjson"
