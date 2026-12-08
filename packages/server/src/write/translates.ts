import type { Env } from "../types"

export const translates = (env: Env): boolean => (env.ANTHROPIC_API_KEY ?? "") !== ""
