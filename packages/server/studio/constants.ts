import type { Flag, IconName, Role, SaveStep } from "./types"

export const LOGIN_PATH = "/studio/login"

export const KEYS_PATH = "/studio"

export const HISTORY_PATH = "/studio/history"

export const ROW_REM = 2.25

export const OVERSCAN = 4

export const SEARCH_ID = "search"

export const PICKER_ID = "language-picker"

export const SET_NAME_ID = "set-name"

export const LAST_LOCALES_KEY = "hl-studio:locales"

export const LOCALE_SETS_KEY = "hl-studio:locale-sets"

export const STEPS: Record<string, number | undefined> = { ArrowDown: 1, ArrowUp: -1 }

export const MODIFIER = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl "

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

export const ICON_PATHS: Record<IconName, string> = {
	search: "M11.5 11.5 14 14M2.75 7a4.25 4.25 0 1 0 8.5 0 4.25 4.25 0 1 0-8.5 0",
	branch:
		"M5 4.5v7M11 6.5c0 2.5-2 3.5-6 4.5M3.5 3a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M3.5 13a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M9.5 5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0",
	commit: "M1.75 8h3.5M10.75 8h3.5M5.5 8a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0",
	close: "m4.5 4.5 7 7M11.5 4.5l-7 7",
	alert: "M8 5v3.25M8 10.75v.01M1.75 8a6.25 6.25 0 1 0 12.5 0 6.25 6.25 0 1 0-12.5 0",
	chevron: "m4.75 6.25 3.25 3.25 3.25-3.25",
}

export const ARGUMENT_HEAD = /\{\s*[^\s{},#']+\s*(?:\}|,\s*(?:plural|selectordinal|select)\s*,)/y

export const SELECTOR = /\s*(?:offset:\s*\d+\s*)?(?:=\d+|[^\s{}]+)\s*\{/y

export const SELECT_HEAD = /,\s*select\s*,$/

export const CHOICE_END = /\s*\}/y

export const QUOTED = /'(?:''|[{}#][^']*'?)/y

export const JSON_HEADERS = { "content-type": "application/json" }

export const SAVE_STEPS: SaveStep["step"][] = ["checking", "translating", "building", "committing"]

export const STEP_LABELS: Record<SaveStep["step"], string> = {
	checking: "Checking",
	translating: "Translating",
	building: "Building",
	committing: "Committing",
}
