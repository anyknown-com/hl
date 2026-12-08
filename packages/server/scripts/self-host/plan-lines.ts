import { newAppUrl } from "./new-app-url.ts"
import type { Files } from "./types.ts"

type Plan = { files: Files; repo: string; owner: string; origin: string; translate: boolean }

export function planLines({ files, repo, owner, origin, translate }: Plan): string[] {
	const secrets = [
		"GITHUB_CLIENT_SECRET",
		"GITHUB_APP_PRIVATE_KEY (as PKCS#8)",
		"GITHUB_WEBHOOK_SECRET",
		"TOKEN_KEY",
	]

	const anthropic = translate ? "Then wrangler asks for ANTHROPIC_API_KEY and hides what you type." : ""

	return [
		"",
		"The real run does this:",
		"1. Checks the Cloudflare login with wrangler whoami. Runs wrangler login if you are not logged in.",
		`2. Uses the origin ${origin}. A workers.dev subdomain comes from the Cloudflare API.`,
		`3. Opens a page on http://127.0.0.1. It posts the manifest below to ${newAppUrl(owner, "User", "<state>")}, or to ${newAppUrl(owner, "Organization", "<state>")} if ${owner} is an organization. You click Create GitHub App.`,
		`4. GitHub sends you back to the page. The code becomes the App's ID, client ID, client secret, webhook secret and private key, kept in ${files.secrets} with mode 600. Git ignores it.`,
		`5. Opens the App's install page. You install it on ${repo}, then press Enter in the terminal.`,
		`6. Writes ${files.config}, below, with the App's ID and client ID in place of the placeholders.`,
		`7. Runs pnpm -w build, then wrangler deploy -c ${files.config}. The deploy creates the KV namespace and the buckets.`,
		`8. Runs wrangler secret put, with the value on stdin, for ${secrets.join(", ")}. TOKEN_KEY is 48 new random bytes, also kept in ${files.secrets}. ${anthropic}`.trim(),
		"9. Prints the studio URL and the claude mcp add line.",
		"A second run skips what is done.",
	]
}
