import { CHECK_INTERVAL_MS } from "../constants"
import { checkAccess } from "../github"
import type { Env, Session } from "../types"
import { deleteSession } from "./delete-session"
import { freshTokens } from "./fresh-tokens"
import { readSession } from "./read-session"
import { writeSession } from "./write-session"

export async function currentSession(env: Env, id: string): Promise<Session | undefined> {
	const session = await readSession(env, id)

	if (session === undefined || Date.now() - session.checkedAt < CHECK_INTERVAL_MS) return session

	const tokens = await freshTokens(env, id, session)
	const grant = tokens === undefined ? undefined : await checkAccess(env, tokens.accessToken, session.id)

	if (tokens === undefined || grant === undefined) {
		await deleteSession(env, id)

		return undefined
	}

	const checked = { ...grant, tokens, checkedAt: Date.now() }

	await writeSession(env, id, checked)

	return checked
}
