import type { Deps } from "./types.ts"

export async function putSecrets(
	deps: Pick<Deps, "wrangler" | "print">,
	config: string,
	secrets: [string, string][],
) {
	for (const [name, value] of secrets) {
		// oxlint-disable-next-line no-await-in-loop
		await deps.wrangler(["secret", "put", name, "-c", config], { input: value })
		deps.print(`Set ${name}.`)
	}
}
