import type { Flag, Role } from "./types"

export const LOGIN_PATH = "/studio/login"

export const ROW_REM = 4

export const OVERSCAN = 8

export const FLAG_LABELS: Record<Flag, string> = {
	missing: "Missing",
	stale: "Stale",
	errors: "Check errors",
}

export const ROLE_LABELS: Record<Role, string> = {
	source: "Source",
	written: "Written",
	translated: "Translated",
}

export const JSON_HEADERS = { "content-type": "application/json" }
