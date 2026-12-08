import { MANIFEST_CODE_TTL_MS } from "./constants.ts"
import { convertCode } from "./convert-code.ts"
import type { App, Deps, SecretsFile } from "./types.ts"

export async function savedApp(
	deps: Pick<Deps, "print" | "fetch">,
	{ manifestCode }: SecretsFile,
): Promise<App | undefined> {
	if (manifestCode === undefined || Date.now() - manifestCode.receivedAt > MANIFEST_CODE_TTL_MS)
		return undefined

	deps.print("Finishing the GitHub App that the last run created.")

	return convertCode(deps, manifestCode.code).catch((error: unknown) => {
		deps.print(`${error instanceof Error ? error.message : String(error)} Creating a new App.`)

		return undefined
	})
}
