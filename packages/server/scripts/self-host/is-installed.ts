import githubAppJwt from "universal-github-app-jwt"
import { GITHUB_API } from "../../src/constants.ts"
import { GITHUB_HEADERS } from "./constants.ts"
import type { App, Deps } from "./types.ts"

export async function isInstalled(deps: Pick<Deps, "fetch">, app: App, repo: string): Promise<boolean> {
	const { token } = await githubAppJwt({ id: app.id, privateKey: app.privateKey })
	const headers = { ...GITHUB_HEADERS, authorization: `Bearer ${token}` }
	const response = await deps.fetch(`${GITHUB_API}/repos/${repo}/installation`, { headers })

	if (response.status === 404) return false
	if (!response.ok) throw new Error(`GitHub answered HTTP ${response.status} about the installation.`)

	return true
}
