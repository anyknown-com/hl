import { githubApi } from "../github"
import type { Write } from "./types"

export async function updateRef({ env, token }: Write, commit: string): Promise<boolean> {
	const path = `/repos/${env.REPO}/git/refs/heads/${env.BRANCH}`
	const body = JSON.stringify({ sha: commit, force: false })
	const response = await githubApi(token, path, { method: "PATCH", body })

	if (response.status === 422) return false
	if (!response.ok) throw new Error(`GitHub ${path}: HTTP ${response.status}`)

	return true
}
