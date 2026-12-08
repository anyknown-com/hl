import type { Deps } from "./types.ts"
import { workerSecrets } from "./worker-secrets.ts"

export async function deployWorker(
	deps: Deps,
	config: string,
	have: string[] | undefined,
): Promise<string[]> {
	if (have) return have

	deps.print(`Building, then deploying ${config}.`)
	await deps.build()
	await deps.wrangler(["deploy", "-c", config], { live: true })

	return (await workerSecrets(deps, config)) ?? []
}
