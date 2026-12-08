import { pushSchema } from "../schemas"
import type { Env } from "../types"

export function watchedPush(env: Env, event: string | undefined, body: string): boolean {
	const push = event === "push" ? pushSchema.safeParse(JSON.parse(body)).data : undefined

	return (
		push?.ref === `refs/heads/${env.BRANCH}` &&
		push.repository.full_name.toLowerCase() === env.REPO.toLowerCase()
	)
}
