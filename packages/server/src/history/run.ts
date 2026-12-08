import type { Env, Head } from "../types"
import type { Budget } from "./budget"

export type Run = { env: Env; budget: Budget; token: () => Promise<string>; head: () => Promise<Head> }
