import type { Run } from "./run"

export async function readObject<T>({ env, budget }: Run, key: string): Promise<T | undefined> {
	budget.spend()

	return (await env.STUDIO_BUCKET.get(key))?.json<T>()
}
