import type { Env } from "../types"
import type { Paths } from "./types"

export function listedVariables(env: Env, { catalog, build }: Paths): Record<string, unknown> {
	const [owner, name] = env.REPO.split("/")

	return { owner, name, catalog, build: build ?? "", marked: build !== undefined }
}
