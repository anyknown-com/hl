import type { Context } from "hono"
import { beginLogin } from "../login"
import type { AppEnv } from "../types"

export function studioLogin(c: Context<AppEnv>): Promise<Response> {
	return beginLogin(c, { flow: "studio" })
}
