import type { Asking } from "./types.ts"

export async function askTranslate(deps: Asking): Promise<boolean> {
	return /^y/i.test(await deps.ask("Translate with Claude? It needs an Anthropic API key. y or n", "n"))
}
