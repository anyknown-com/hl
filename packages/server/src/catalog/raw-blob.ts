import { githubApi } from "../github"
import type { Env } from "../types"

export async function rawBlob(env: Env, token: string, oid: string): Promise<string> {
	const response = await githubApi(token, `/repos/${env.REPO}/git/blobs/${oid}`, {
		accept: "application/vnd.github.raw+json",
	})

	if (!response.ok) throw new Error(`GitHub blob ${oid}: HTTP ${response.status}`)

	return response.text()
}
