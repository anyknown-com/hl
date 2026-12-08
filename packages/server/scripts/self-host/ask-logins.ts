import type { Asking, OwnerKind } from "./types.ts"

export async function askLogins(deps: Asking, owner: string, kind: OwnerKind | undefined): Promise<string[]> {
	const organization = kind === "Organization"
	const note = organization ? `. Members of ${owner} may log in anyway` : ""
	const question = `GitHub logins that may log in, comma-separated${note}`
	const answer = await deps.ask(question, organization ? "" : owner)

	return answer
		.split(",")
		.map((login) => login.trim())
		.filter(Boolean)
}
