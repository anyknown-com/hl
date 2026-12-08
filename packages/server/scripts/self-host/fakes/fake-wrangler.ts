import type { WranglerOptions } from "../types.ts"
import { ACCOUNTS, CLOUDFLARE_TOKEN, TYPED_IN_WRANGLER } from "./constants.ts"
import type { World } from "./types.ts"

export async function fakeWrangler(
	world: World,
	args: string[],
	options: WranglerOptions = {},
): Promise<string> {
	const [command, action, name] = args
	const secret = command === "secret"

	world.commands.push(args.join(" "))

	if (command === "whoami") return JSON.stringify({ loggedIn: true, accounts: ACCOUNTS })
	if (command === "auth") return JSON.stringify({ type: "oauth", token: CLOUDFLARE_TOKEN })
	if (command === "deploy") world.deployed = true
	if (secret && action === "put") world.secrets.set(name, options.input ?? TYPED_IN_WRANGLER)
	if (!secret || action !== "list") return ""
	if (!world.deployed) throw new Error("This Worker does not exist on your account.")

	return JSON.stringify([...world.secrets.keys()].map((key) => ({ name: key, type: "secret_text" })))
}
