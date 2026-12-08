const CJK = String.raw`\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}`

export const WORD = new RegExp(String.raw`[${CJK}]|(?:(?![${CJK}])[\p{L}\p{N}\p{M}_'’])+|\s+|[\s\S]`, "gu")

export const MAX_DIFF_CELLS = 250_000

export const SIGNS = { before: "−", after: "+" }

export const DATE_FORMAT = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" })

export const KEYS_SHOWN = 10
