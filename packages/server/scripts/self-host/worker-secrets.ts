import { secretListSchema } from "./schemas.ts"
import type { Deps } from "./types.ts"

export async function workerSecrets(
	deps: Pick<Deps, "wrangler">,
	config: string,
): Promise<string[] | undefined> {
	const listed = await deps
		.wrangler(["secret", "list", "-c", config, "--format", "json"])
		.catch(() => undefined)

	return listed === undefined
		? undefined
		: secretListSchema.parse(JSON.parse(listed)).map((secret) => secret.name)
}
