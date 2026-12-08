import { env } from "cloudflare:workers"

type Method = (...args: unknown[]) => unknown

export function countedEnv(): { env: Cloudflare.Env; count: () => number } {
	let operations = 0

	const counted = <T extends object>(binding: T): T =>
		new Proxy(binding, {
			get(target, name) {
				const value: unknown = Reflect.get(target, name)

				if (typeof value !== "function") return value

				return (...args: unknown[]) => {
					operations++

					return (value as Method).apply(target, args)
				}
			},
		})

	const bindings = {
		...env,
		STUDIO_BUCKET: counted(env.STUDIO_BUCKET),
		PUBLIC_BUCKET: counted(env.PUBLIC_BUCKET),
		OAUTH_KV: counted(env.OAUTH_KV),
		ANONYMOUS_LIMIT: counted(env.ANONYMOUS_LIMIT),
		HISTORY_LIMIT: counted(env.HISTORY_LIMIT),
	}

	return { env: bindings, count: () => operations }
}
