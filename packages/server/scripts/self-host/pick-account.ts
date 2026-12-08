import { askValid } from "./ask-valid.ts"
import type { Account, Asking } from "./types.ts"

export async function pickAccount(
	deps: Asking,
	pinned: string | undefined,
	accounts: Account[],
): Promise<string> {
	if (pinned) return pinned
	if (accounts.length < 2) return accounts[0].id

	accounts.forEach((account, index) => deps.print(`${index + 1}. ${account.name}`))

	const pick = await askValid(deps, "Cloudflare account, by number", "1", /^\d+$/)

	return accounts[Number(pick) - 1]?.id ?? pickAccount(deps, pinned, accounts)
}
