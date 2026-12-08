import type { Context } from "hono"
import type { AppEnv, Grant, LoginState, Tokens } from "../types"
import { finishStudioLogin } from "./finish-studio-login"

type Finish = (c: Context<AppEnv>, grant: Grant, tokens: Tokens, login: LoginState) => Promise<Response>

export const loginFlows: Record<LoginState["flow"], Finish> = { studio: finishStudioLogin }
