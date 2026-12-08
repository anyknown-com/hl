import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod"
import { NO_USAGE } from "../../core/translate/constants"
import { translationSchema } from "../../core/translate/schemas"
import type { Answer } from "../../core/translate/types"

export const OUTPUT_FORMAT = betaZodOutputFormat(translationSchema)

export const DIRECT_CACHE = { type: "ephemeral" } as const

export const BATCH_CACHE = { type: "ephemeral", ttl: "1h" } as const

export const NO_ANSWER: Answer = { translation: null, usage: NO_USAGE }

export const FIRST_POLL_MS = 5_000

export const MAX_POLL_MS = 60_000
