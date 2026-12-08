import type { Access, Env } from "../types"
import { repoPermissions } from "./repo-permissions"

export async function repoAccess(env: Env, userToken: string): Promise<Access | undefined> {
	const permissions = await repoPermissions(env, userToken)

	if (permissions?.push) return "write"

	return permissions?.pull ? "read" : undefined
}
