import { askValid } from "./ask-valid.ts"
import { DOMAIN_PATTERN } from "./constants.ts"
import { isPlaceholder } from "./is-placeholder.ts"
import type { Asking } from "./types.ts"

type Origin = { origin: string; domain?: string }

export async function askOrigin(
	deps: Asking,
	current: string,
	workersDev: () => Promise<string>,
): Promise<Origin> {
	if (!isPlaceholder(current)) return { origin: current }

	const question = "Custom domain on Cloudflare, for example hl.example.com. Enter for workers.dev"
	const domain = await askValid(deps, question, "", DOMAIN_PATTERN)

	return domain ? { origin: `https://${domain}`, domain } : { origin: await workersDev() }
}
