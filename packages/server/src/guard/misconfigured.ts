import type { Env } from "../types"
import { secretsSchema } from "./schemas"

export function misconfigured(env: Env): Response | undefined {
	const { error } = secretsSchema.safeParse(env)

	if (error === undefined) return undefined

	const names = error.issues.map((issue) => issue.path.join(".")).join(", ")

	// oxlint-disable-next-line no-console
	console.error(`hl: secrets missing or too short: ${names}`)

	return new Response("This hl server is missing a secret. Its operator must set it.", { status: 500 })
}
