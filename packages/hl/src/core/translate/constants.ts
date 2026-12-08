export const DEFAULT_MODEL = "claude-sonnet-5-5"

export const EFFORT = "medium"

export const MAX_TOKENS = 64_000

export const FALLBACK_BETA = "server-side-fallback-2026-07-01"

export const BATCH_SIZE = 100

export const PARALLEL_REQUESTS = 4

export const SOURCE_CHANGED = "its human text changed while it was translated"

export const NOT_TRANSLATED = "its locale is no longer translated"

export const NO_USAGE = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 }

export const LOCK_FILE = "hl.lock.json"

export const SYSTEM_PROMPT = `You translate the interface text of an app.

The user message is JSON:
- targetLocale: the locale to write.
- targetPluralCategories: the CLDR plural categories of the target locale.
- sourceLocale: the locale the app is written in.
- namespace: the group of the messages.
- glossary: terms and their required translation in the target locale.
- style: optional. A style note for the target locale, such as the level of politeness.
- messages: for each key, every human-written version by locale, an optional description for translators, and an optional "rejected" note. A rejected note means that your earlier translation of this key failed validation, and says why.

Translate every message into the target locale. Translate from the English (en) version when there is one, otherwise from the source locale. Use the other versions as context.

Rules:
- Messages use ICU MessageFormat. Keep the syntax exactly. Keep every argument name exactly, and do not translate it.
- Keep every {name} placeholder.
- Translate the text inside plural and select branches. Do not translate the select keys.
- In a plural, write one branch for each target plural category. Keep exact branches such as =0. Keep # where the number goes.
- Keep the escapes '' and '{' valid.
- Never return an empty message.
- Keep each leading and trailing space of the version you translate from, unless the target language writes without spaces between words, as Chinese and Japanese do.
- Use the glossary translations.
- Follow the style note when there is one.
- Match the tone and the length of the human versions. Interface text must stay short.
- Return one entry for each key, with the key unchanged.`
