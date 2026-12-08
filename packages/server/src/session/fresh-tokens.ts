import { renewTokens } from "../github"
import type { Env, Session, Tokens } from "../types"
import { readSession } from "./read-session"

export async function freshTokens(env: Env, id: string, { tokens }: Session): Promise<Tokens | undefined> {
	const renewed = await renewTokens(env, tokens)

	if (renewed !== undefined) return renewed

	const latest = await readSession(env, id)

	return latest !== undefined && latest.tokens.refreshToken !== tokens.refreshToken
		? latest.tokens
		: undefined
}
