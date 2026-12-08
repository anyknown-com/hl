import Anthropic from "@anthropic-ai/sdk"
import { askDirect } from "@anyknown/hl/claude"
import { DEFAULT_MODEL, directClient } from "@anyknown/hl/core"
import type { ModelClient } from "@anyknown/hl/core"
import type { Env } from "../types"
import type { UserQuota } from "./user-quota"

export function claudeClient(env: Env, quota: UserQuota): ModelClient {
	const ask = directClient(askDirect(new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }), DEFAULT_MODEL))

	return (batches) => {
		quota.spend(batches.reduce((sum, { messages }) => sum + messages.length, 0))

		return ask(batches)
	}
}
