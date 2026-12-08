import type { Env as ServerEnv } from "../src/types"

declare global {
	namespace Cloudflare {
		interface Env extends ServerEnv {}
	}
}
